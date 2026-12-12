import { POST as postPhoto } from '@/app/api/animals/[animalId]/photo/route'

type RouteContext = { params: Promise<{ petId: string }> }

export async function POST(request: Request, { params }: RouteContext) {
  const { petId } = await params
  return postPhoto(request, { params: Promise.resolve({ animalId: petId }) })
}
