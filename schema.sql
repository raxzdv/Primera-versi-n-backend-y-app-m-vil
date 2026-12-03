-- Tabla de usuarios (padres e hijos)
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  rol TEXT CHECK (rol IN ('padre', 'hijo')) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de dispositivos (cada teléfono registrado)
CREATE TABLE IF NOT EXISTS dispositivos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  token_push TEXT,
  ultima_lat DOUBLE PRECISION,
  ultima_lng DOUBLE PRECISION,
  ultima_actualizacion TIMESTAMP WITH TIME ZONE,
  precision_metros INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de vinculaciones padre-hijo
CREATE TABLE IF NOT EXISTS vinculaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  padre_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  hijo_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  activo BOOLEAN DEFAULT TRUE,
  UNIQUE (padre_id, hijo_id)
);

-- Índices para consultas rápidas
CREATE INDEX IF NOT EXISTS idx_vinculaciones_padre ON vinculaciones(padre_id);
CREATE INDEX IF NOT EXISTS idx_vinculaciones_hijo ON vinculaciones(hijo_id);
CREATE INDEX IF NOT EXISTS idx_dispositivos_usuario ON dispositivos(usuario_id);