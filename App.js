import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, Platform, FlatList, ActivityIndicator
} from 'react-native';
import * as Location from 'expo-location';

// CAMBIA esta URL por la de tu backend en Render/Railway
const API_URL = 'https://tu-backend.onrender.com';

export default function App() {
  const [pantalla, setPantalla] = useState('login');
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [hijos, setHijos] = useState([]);
  const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(false);

  // Render según pantalla y rol
  if (pantalla === 'login') return <PantallaLogin />;
  if (pantalla === 'register') return <PantallaRegistro />;
  if (usuario && usuario.rol === 'padre') return <PantallaPadre />;
  if (usuario && usuario.rol === 'hijo') return <PantallaHijo />;
  return <PantallaLogin />;

  // ---------- Pantalla Login ----------
  function PantallaLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    return (
      <View style={styles.pantalla}>
        <Text style={styles.titulo}>Control Parental</Text>
        <Text style={styles.subtitulo}>Iniciar sesión</Text>

        <TextInput style={styles.input} placeholder="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry value={password} onChangeText={setPassword} />

        <TouchableOpacity style={styles.boton} onPress={handleLogin}>
          <Text style={styles.textoBoton}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.link} onPress={() => setPantalla('register')}>
          <Text style={styles.textoLink}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
        {mensaje && <Text style={styles.error}>{mensaje}</Text>}
      </View>
    );

    async function handleLogin() {
      try {
        const res = await fetch(`${API_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (res.ok) {
          setToken(data.token);
          setUsuario(data.usuario);
          setMensaje('');
        } else {
          setMensaje(data.error || 'Error al iniciar sesión');
        }
      } catch (e) {
        setMensaje('No se pudo conectar al servidor');
      }
    }
  }

  // ---------- Pantalla Registro ----------
  function PantallaRegistro() {
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rol, setRol] = useState('hijo');

    return (
      <View style={styles.pantalla}>
        <Text style={styles.titulo}>Registro</Text>
        <Text style={styles.subtitulo}>Crea tu cuenta</Text>

        <TextInput style={styles.input} placeholder="Nombre completo" value={nombre} onChangeText={setNombre} />
        <TextInput style={styles.input} placeholder="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry value={password} onChangeText={setPassword} />

        <Text style={styles.etiqueta}>¿Quién eres?</Text>
        <View style={styles.selectorRol}>
          <TouchableOpacity style={[styles.opcionRol, rol === 'padre' && styles.opcionSeleccionada]} onPress={() => setRol('padre')}>
            <Text style={styles.textoRol}>Padre</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.opcionRol, rol === 'hijo' && styles.opcionSeleccionada]} onPress={() => setRol('hijo')}>
            <Text style={styles.textoRol}>Hijo</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.boton} onPress={handleRegistro}>
          <Text style={styles.textoBoton}>Crear cuenta</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.link} onPress={() => setPantalla('login')}>
          <Text style={styles.textoLink}>Ya tengo cuenta, iniciar sesión</Text>
        </TouchableOpacity>
        {mensaje && <Text style={styles.error}>{mensaje}</Text>}
      </View>
    );

    async function handleRegistro() {
      try {
        const res = await fetch(`${API_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, email, password, rol })
        });
        const data = await res.json();
        if (res.ok) {
          setToken(data.token);
          setUsuario(data.usuario);
          setMensaje('');
        } else {
          setMensaje(data.error || 'Error al registrarse');
        }
      } catch (e) {
        setMensaje('No se pudo conectar al servidor');
      }
    }
  }

  // ---------- Pantalla Padre ----------
  function PantallaPadre() {
    useEffect(() => {
      cargarHijos();
    }, []);

    async function cargarHijos() {
      setCargando(true);
      try {
        const res = await fetch(`${API_URL}/api/hijos`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setHijos(data.hijos);
        } else {
          Alert.alert('Error', data.error || 'No se pudieron cargar los hijos');
        }
      } catch (e) {
        Alert.alert('Error', 'No se pudo conectar al servidor');
      } finally {
        setCargando(false);
      }
    }

    async function verUbicacion(hijoId) {
      try {
        const res = await fetch(`${API_URL}/api/ubicacion/${hijoId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setUbicacionSeleccionada(data);
          Alert.alert(
            `Última ubicación de ${data.nombre}`,
            `Lat: ${data.ultima_lat}\nLng: ${data.ultima_lng}\nPrecisión: ${data.precision_metros || 'N/A'} m\nActualizado: ${data.ultima_actualizacion || 'Desconocida'}`
          );
        } else {
          Alert.alert('Error', data.error || 'No se pudo obtener la ubicación');
        }
      } catch (e) {
        Alert.alert('Error', 'No se pudo conectar al servidor');
      }
    }

    function cerrarSesion() {
      setToken(null);
      setUsuario(null);
      setPantalla('login');
      setHijos([]);
    }

    return (
      <View style={styles.pantalla}>
        <View style={styles.header}>
          <Text style={styles.titulo}>Padres</Text>
          <Text style={styles.subtitulo}>Hola, {usuario?.nombre}</Text>
        </View>

        {cargando ? (
          <View style={styles.centrado}><ActivityIndicator size="large" /></View>
        ) : (
          <FlatList
            data={hijos}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={styles.tarjetaHijo}>
                <Text style={styles.nombreHijo}>{item.nombre}</Text>
                <Text style={styles.emailHijo}>{item.email}</Text>
                {item.ultima_lat && item.ultima_lng ? (
                  <View style={styles.infoUbicacion}>
                    <Text style={styles.textoUbicacion}>Última ubicación:</Text>
                    <Text style={styles.coordenadas}>Lat: {item.ultima_lat.toFixed(4)}, Lng: {item.ultima_lng.toFixed(4)}</Text>
                    <Text style={styles.fechaUbicacion}>{item.ultima_actualizacion ? new Date(item.ultima_actualizacion).toLocaleString() : 'Desconocida'}</Text>
                  </View>
                ) : (
                  <Text style={styles.sinUbicacion}>Sin ubicación registrada aún</Text>
                )}
                <TouchableOpacity style={styles.botonVer} onPress={() => verUbicacion(item.id)}>
                  <Text style={styles.textoBotonVer}>Ver detalles</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}

        <TouchableOpacity style={styles.botonSalir} onPress={cerrarSesion}>
          <Text style={styles.textoBotonSalir}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ---------- Pantalla Hijo ----------
  function PantallaHijo() {
    const [ubi, setUbi] = useState(null);

    async function solicitarUbicacion() {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          status = await Location.requestBackgroundPermissionsAsync();
        }
        if (status !== 'granted') {
          Alert.alert('Permiso denegado', 'Necesitas permitir la ubicación para compartirla.');
          return;
        }

        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const { coords } = loc;

        const res = await fetch(`${API_URL}/api/ubicacion`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            lat: coords.latitude,
            lng: coords.longitude,
            precision: coords.accuracy
          })
        });

        const data = await res.json();
        if (res.ok) {
          setUbi({ lat: coords.latitude, lng: coords.longitude, precision: coords.accuracy, fecha: new Date() });
          Alert.alert('Éxito', 'Ubicación enviada a tu padre.');
        } else {
          Alert.alert('Error', data.error || 'No se pudo enviar la ubicación');
        }
      } catch (e) {
        Alert.alert('Error', 'No se pudo obtener la ubicación');
      }
    }

    function cerrarSesion() {
      setToken(null);
      setUsuario(null);
      setPantalla('login');
      setUbi(null);
    }

    return (
      <View style={styles.pantalla}>
        <View style={styles.header}>
          <Text style={styles.titulo}>Hijo</Text>
          <Text style={styles.subtitulo}>Hola, {usuario?.nombre}</Text>
        </View>

        <TouchableOpacity style={styles.botonEnviar} onPress={solicitarUbicacion}>
          <Text style={styles.textoBotonEnviar}>Enviar mi ubicación ahora</Text>
        </TouchableOpacity>

        {ubi && (
          <View style={styles.tarjetaUbicacion}>
            <Text style={styles.tituloUbicacion}>Tu última ubicación enviada:</Text>
            <Text style={styles.coordenadas}>Lat: {ubi.lat.toFixed(4)}, Lng: {ubi.lng.toFixed(4)}</Text>
            <Text style={styles.fechaUbicacion}>Precisión: ±{ubi.precision?.toFixed(0) || 'N/A'} m</Text>
            <Text style={styles.fechaUbicacion}>{ubi.fecha.toLocaleString()}</Text>
          </View>
        )}

        <TouchableOpacity style={styles.botonSalir} onPress={cerrarSesion}>
          <Text style={styles.textoBotonSalir}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, padding: 24, backgroundColor: '#f5f5f5', justifyContent: 'center' },
  header: { paddingHorizontal: 24, paddingVertical: 16, backgroundColor: '#2c3e50', alignItems: 'center' },
  titulo: { fontSize: 26, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  subtitulo: { fontSize: 16, color: '#ecf0f1' },
  input: { backgroundColor: '#fff', padding: 12, marginVertical: 8, borderRadius: 8, fontSize: 16, color: '#333' },
  etiqueta: { fontSize: 14, fontWeight: '600', color: '#555', marginTop: 12, marginBottom: 6 },
  selectorRol: { flexDirection: 'row', justifyContent: 'center', marginVertical: 8 },
  opcionRol: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: '#2c3e50', marginHorizontal: 6 },
  opcionSeleccionada: { backgroundColor: '#2c3e50', borderColor: '#2c3e50' },
  textoRol: { color: '#2c3e50', fontWeight: '600' },
  boton: { backgroundColor: '#27ae60', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 16 },
  textoBoton: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { marginTop: 16, alignItems: 'center' },
  textoLink: { color: '#2980b9', fontSize: 14 },
  error: { color: '#c0392b', fontSize: 14, marginTop: 8, textAlign: 'center' },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  botonSalir: { backgroundColor: '#c0392b', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  textoBotonSalir: { color: '#fff', fontWeight: 'bold' },
  tarjetaHijo: { backgroundColor: '#fff', padding: 16, marginVertical: 8, borderRadius: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  nombreHijo: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  emailHijo: { fontSize: 14, color: '#7f8c8d', marginBottom: 8 },
  infoUbicacion: { marginTop: 8 },
  textoUbicacion: { fontSize: 14, fontWeight: '600', color: '#2980b9' },
  coordenadas: { fontSize: 14, color: '#333', marginTop: 4 },
  fechaUbicacion: { fontSize: 12, color: '#95a5a6', marginTop: 2 },
  sinUbicacion: { fontSize: 14, color: '#bdc3c7', marginTop: 8 },
  botonVer: { backgroundColor: '#3498db', padding: 10, borderRadius: 6, alignItems: 'center', marginTop: 8 },
  textoBotonVer: { color: '#fff', fontWeight: '600', fontSize: 14 },
  botonEnviar: { backgroundColor: '#27ae60', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 30, elevation: 3 },
  textoBotonEnviar: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  tarjetaUbicacion: { backgroundColor: '#e8f6f3', padding: 16, marginTop: 20, borderRadius: 10 },
  tituloUbicacion: { fontSize: 16, fontWeight: 'bold', color: '#16a085', marginBottom: 6 }
});