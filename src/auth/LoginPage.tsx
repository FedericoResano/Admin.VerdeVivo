import { CircleAlert, LockKeyhole } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ApiError } from '../shared/api/http'
import { Button } from '../shared/ui/Button'
import { TextField } from '../shared/ui/forms'
import { LogoMark } from '../shared/ui/icons'
import { useLogin } from './session'
import styles from './LoginPage.module.css'

/** Solo acepta rutas internas del panel (evita redirecciones a otros sitios vía ?volver=). */
function safeReturnPath(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/login') ? value : '/productos'
}

export function LoginPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    login.mutate(
      { email: email.trim(), password },
      { onSuccess: () => navigate(safeReturnPath(params.get('volver')), { replace: true }) },
    )
  }

  const error = login.error instanceof ApiError ? login.error : null

  return (
    <main className={styles.page}>
      <title>Ingresar · Verde Vivo Admin</title>
      <form className={styles.card} onSubmit={onSubmit} noValidate>
        <div className={styles.brand}>
          <span className={styles.logo}>
            <LogoMark width={30} height={30} />
          </span>
          <div>
            <strong>Verde Vivo</strong>
            <span>Panel de administración</span>
          </div>
        </div>

        <h1>Ingresar</h1>
        <p className={styles.lead}>Solo para cuentas habilitadas por un administrador.</p>

        {error && (
          <div className="alert" role="alert">
            <CircleAlert size={18} />
            <div className="alert-body">{error.message}</div>
          </div>
        )}

        <TextField label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button type="submit" size="lg" block icon={<LockKeyhole size={18} />} disabled={login.isPending || !email || !password}>
          {login.isPending ? 'Ingresando…' : 'Ingresar'}
        </Button>
        <p className={styles.note}>Después de 5 intentos fallidos la cuenta se bloquea 15 minutos.</p>
      </form>
    </main>
  )
}
