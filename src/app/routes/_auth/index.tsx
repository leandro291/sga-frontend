import { createFileRoute } from '@tanstack/react-router'
import { MiSesion } from '@/features/auth/components/mi-sesion'

export const Route = createFileRoute('/_auth/')({ component: MiSesion })
