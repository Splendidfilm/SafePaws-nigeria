import { GET as getAnimal, PATCH as patchAnimal, DELETE as deleteAnimal } from '@/app/api/animals/[animalId]/route'

type RouteContext = { params: Promise<{ petId: string }> }

export async function GET(request: Request, { params }: RouteContext) {
  const { petId } = await params
  return getAnimal(request, { params: Promise.resolve({ animalId: petId }) })
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { petId } = await params
  return patchAnimal(request, { params: Promise.resolve({ animalId: petId }) })
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const { petId } = await params
  return deleteAnimal(request, { params: Promise.resolve({ animalId: petId }) })
}
