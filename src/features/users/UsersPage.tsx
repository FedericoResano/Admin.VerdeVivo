import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError, http } from '../../shared/api/http'
import type { AdminUser } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { Spinner } from '../../shared/ui/common'
import { TextField } from '../../shared/ui/forms'
import { useToast } from '../../shared/ui/Toaster'
import styles from './UsersPage.module.css'

const usersKey = ['users'] as const

export function UsersPage() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const users = useQuery({ queryKey: usersKey, queryFn: ({ signal }) => http.get<AdminUser[]>('/users', undefined, signal) })

  const create = useMutation({
    mutationFn: (body: { email: string; password: string }) => http.post<AdminUser>('/users', body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey }),
  })
  const setActive = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => http.put<void>(`/users/${id}/active`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey }),
    onError: (e) => toast.error(e.message),
  })

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const createError = create.error instanceof ApiError ? create.error : null

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    create.mutate(
      { email: email.trim(), password },
      {
        onSuccess: (user) => {
          toast.success(`${user.email} ya puede ingresar al panel.`)
          setEmail('')
          setPassword('')
        },
      },
    )
  }

  return (
    <>
      <title>Usuarios · Verde Vivo Admin</title>
      <header className="page-head">
        <div>
          <h1>Usuarios</h1>
          <p>Cuentas con acceso al panel. No hay registro público: las altas se hacen acá.</p>
        </div>
      </header>

      <div className={styles.layout}>
        <section>
          {users.isPending ? (
            <Spinner />
          ) : users.isError ? (
            <div className="alert" role="alert">
              <CircleAlert size={18} />
              <div className="alert-body">{users.error.message}</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Estado</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {users.data.map((u) => (
                    <tr key={u.id}>
                      <td>
                        {u.email} {u.isCurrentUser && <span className="pill muted">Vos</span>}
                      </td>
                      <td>{u.isActive ? <span className="pill green">Activo</span> : <span className="pill red">Desactivado</span>}</td>
                      <td className="num">
                        {!u.isCurrentUser && (
                          <Button
                            size="sm"
                            variant={u.isActive ? 'outline' : 'primary'}
                            disabled={setActive.isPending}
                            onClick={() => setActive.mutate({ id: u.id, isActive: !u.isActive })}
                          >
                            {u.isActive ? 'Desactivar' : 'Reactivar'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className={styles.note}>Al desactivar una cuenta, su sesión se cierra en menos de un minuto.</p>
        </section>

        <form className="card" onSubmit={onSubmit} noValidate>
          <h2 className="card-title">Nuevo administrador</h2>
          <div className={styles.form}>
            <TextField label="Email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} error={createError?.field('email')} />
            <TextField
              label="Contraseña inicial"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={createError?.field('password')}
              hint="Mínimo 10 caracteres, con mayúscula, minúscula y número. Pasásela por un canal seguro."
            />
            {createError && !Object.keys(createError.fieldErrors).length && (
              <div className="alert" role="alert">
                <CircleAlert size={18} />
                <div className="alert-body">{createError.message}</div>
              </div>
            )}
            <Button type="submit" icon={<UserPlus size={17} />} disabled={create.isPending || !email || !password}>
              {create.isPending ? 'Creando…' : 'Crear cuenta'}
            </Button>
          </div>
        </form>
      </div>
    </>
  )
}
