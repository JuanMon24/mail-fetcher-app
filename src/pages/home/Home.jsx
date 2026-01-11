import { useMemo } from "react";
import Table from "../../components/organisms/Table";

const Home = () => {

  const columns = useMemo(
    () => [
      {
        header: 'Archivo',
        accessorKey: 'archivo',
        meta: { className: 'w-[28%]' },
        cell: ({ getValue }) => (
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-file-excel text-green-600 flex-shrink-0"></i>
            <span className="truncate" >{getValue()}</span>
          </div>
        )
      },
      {
        header: 'Nombre',
        accessorKey: 'nombre',
      },
      {
        header: 'Fecha',
        accessorKey: 'fecha',
      },
      {
        header: 'Peso (bytes)',
        accessorKey: 'size',
      },
    ],
    []
  )

  return (
    <main>
      <h1 className="mb-8">Mail Fetcher App</h1>
      <Table columns={columns} />
    </main>
  );
};

export default Home;
