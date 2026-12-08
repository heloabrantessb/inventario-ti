import { useCallback, useEffect, useState } from 'react'

type Estado<T> =
  | { status: 'carregando'; data?: undefined; error?: undefined }
  | { status: 'ok'; data: T; error?: undefined }
  | { status: 'erro'; data?: undefined; error: Error }

/** Carrega dados assíncronos e expõe recarregar() para depois de salvar algo. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [estado, setEstado] = useState<Estado<T>>({ status: 'carregando' })
  const [versao, setVersao] = useState(0)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const carregar = useCallback(fn, deps)

  useEffect(() => {
    let ativo = true
    carregar()
      .then((data) => ativo && setEstado({ status: 'ok', data }))
      .catch((error: Error) => ativo && setEstado({ status: 'erro', error }))
    return () => {
      ativo = false
    }
  }, [carregar, versao])

  const recarregar = useCallback(() => setVersao((v) => v + 1), [])

  return { ...estado, recarregar }
}
