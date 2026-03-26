import CarForm from "@/app/admin/components/CarForm";

interface EditCarPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCarPage({ params }: EditCarPageProps) {
  const { id } = await params;
  return <CarForm carId={id} />;
}
