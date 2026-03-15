import { createFileRoute, useRouter } from '@tanstack/react-router'
import { generateStriderMap } from '../../../../src/index'
import { JsonPage } from '../components/JsonPage'

export const Route = createFileRoute('/__strider/map')({
  component: StriderMapRoute,
})

function StriderMapRoute() {
  const router = useRouter()
  const map = generateStriderMap(router)
  return <JsonPage title="Strider Map" data={map} />
}

