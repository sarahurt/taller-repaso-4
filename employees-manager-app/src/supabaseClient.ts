// Importamos la función para crear el cliente de Supabase
import { createClient } from '@supabase/supabase-js'

// con estas leemos las variables de entorno del archivo .env
// Estas variables conectan la app con el proyecto de Supabase oses IMPORTANTISIMOS SARA SOFIA
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
// Creo y exporto el cliente de supabase
// Este cliente es el que usare en todos los componentes para hacer consultas a la base de datos
export const supabase = createClient(supabaseUrl, supabaseAnonKey)