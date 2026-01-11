import { useState, useRef, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender
} from '@tanstack/react-table';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { useGlobalContext } from '../../context/global.context';
import FadeContent from '../atoms/FadeContent';

const Table = ({ columns: userColumns }) => {
  const { state } = useGlobalContext()
  const { data, loading, error } = state
  const [sorting, setSorting] = useState([])
  const [filtering, setFiltering] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [records, setRecords] = useState([]);
  const MySwal = withReactContent(Swal);


  useEffect(() => {
    setRecords(data);
  }, [data]);

  const BASE_URL = 'https://owak.co/toolbox/mail-fetcher-app/reports/'
  const BACKEND_URL = 'https://mail-fetcher.onrender.com';


  const selectColumn = {
    id: 'select',
    meta: { className: 'w-12' },
    header: ({ table }) => {
      const ref = useRef()

      useEffect(() => {
        if (ref.current) {
          ref.current.indeterminate = table.getIsSomePageRowsSelected()
        }
      }, [table.getIsSomePageRowsSelected()])

      return (
        <input
          ref={ref}
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
        />
      )
    },
    cell: ({ row }) => (
      <input
        type="checkbox"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onChange={row.getToggleSelectedHandler()}
      />
    )
  }

  const accionesColumn = {
    id: 'acciones',
    header: 'Acciones',
    meta: { className: 'w-[22%]' },
    cell: ({ row }) => {
      const { archivo } = row.original;
      const url = `${BASE_URL}${archivo}`;

      const handleRowDownload = async () => {
        const { archivo } = row.original;
        const url = `${BASE_URL}${archivo}`;

        try {
          const response = await fetch(url);
          if (!response.ok) throw new Error(`Error al descargar: ${response.status}`);

          const blob = await response.blob();
          const blobUrl = window.URL.createObjectURL(blob);

          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = archivo;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(blobUrl);

          await MySwal.fire({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            icon: 'success',
            title: `Descargando:\n${archivo}`,
            didOpen: (toast) => {
              toast.addEventListener('mouseenter', Swal.stopTimer)
              toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
          });

        } catch (err) {
          console.error('❌ Error al descargar archivo:', err);
          await MySwal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Ocurrió un error al descargar el archivo.'
          });
        }
      };


      const handleRowDelete = async () => {
        const { archivo } = row.original;

        const result = await MySwal.fire({
          title: `¿Eliminar “${archivo}”?`,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Sí, eliminar',
          cancelButtonText: 'Cancelar',
          reverseButtons: true
        });

        if (!result.isConfirmed) return;

        try {
          const res = await fetch(`${BACKEND_URL}/api/informes/${archivo}`, {
            method: 'DELETE',
          });

          if (!res.ok) {
            const text = await res.text();
            throw new Error(`Error ${res.status}: ${text}`);
          }

          const { success } = await res.json();
          if (!success) throw new Error('No se pudo eliminar el archivo remotamente');

          setRecords(prev => prev.filter(r => r.archivo !== archivo));

          await MySwal.fire({
            icon: 'success',
            title: 'Eliminado',
            text: `✅ Archivo eliminado: ${archivo}`,
            timer: 2000,
            showConfirmButton: false
          });
        } catch (err) {
          console.error('❌ Error al eliminar archivo:', err);
          await MySwal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Ocurrió un error al eliminar el archivo. Revisa consola.',
          });
        }
      };

      return (
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRowDownload}
            className="flex items-center justify-center w-8 h-8 text-white bg-green-600 rounded hover:bg-green-700 transition-colors duration-200"
            title="Descargar archivo"
            aria-label={`Descargar ${archivo}`}
          >
            <i className="fas fa-download text-sm"></i>
          </button>

          <button
            onClick={handleRowDelete}
            className="flex items-center justify-center w-8 h-8 text-white bg-red-600 rounded hover:bg-red-700 transition-colors duration-200"
            title="Eliminar archivo"
            aria-label={`Eliminar ${archivo}`}
          >
            <i className="fas fa-trash text-sm"></i>
          </button>
        </div>
      );
    }
  };

  const columns = [selectColumn, ...userColumns, accionesColumn];

  const table = useReactTable({
    data: records,
    columns,
    state: {
      sorting,
      globalFilter: filtering,
      rowSelection
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFiltering,
    onRowSelectionChange: setRowSelection,
    getRowId: row => `${row.grupoId}-${row.id}`,
    enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  const selectedData = table
    .getSelectedRowModel()
    .flatRows
    .map(r => r.original)

  const handleDownloadSeleccionados = async () => {
    if (selectedData.length === 0) {
      await MySwal.fire({
        icon: 'info',
        title: 'Sin selección',
        text: 'Por favor selecciona al menos un archivo',
      });
      return;
    }

    if (selectedData.length === 1) {
      const { archivo } = selectedData[0];
      const url = `${BASE_URL}${archivo}`;
      const link = document.createElement('a');
      link.href = url;
      link.download = archivo;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // ✅ Confirmación de descarga simple
      await MySwal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        icon: 'success',
        title: `Descargando:\n${archivo}`,
        didOpen: (toast) => {
          toast.addEventListener('mouseenter', Swal.stopTimer)
          toast.addEventListener('mouseleave', Swal.resumeTimer)
        }
      });

      return;
    }

    try {
      const urls = selectedData.map(({ archivo }) => `${BASE_URL}${archivo}`);
      const respuestas = await Promise.all(
        urls.map((url) =>
          fetch(url).then((res) => {
            if (!res.ok) throw new Error(`Error al bajar ${url}`);
            return res.text();
          })
        )
      );

      let combinado = '';
      respuestas.forEach((textoCsv, idx) => {
        const lineas = textoCsv.split(/\r?\n/);
        if (idx === 0) {
          combinado = lineas.join('\n');
        } else {
          combinado += '\n' + lineas.slice(1).join('\n');
        }
      });

      const blob = new Blob([combinado], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const urlBlob = URL.createObjectURL(blob);
      link.href = urlBlob;
      link.download = 'informes_sent_emails.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(urlBlob);

      // ✅ Confirmación para descarga múltiple
      await MySwal.fire({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        icon: 'success',
        title: `✅ ${selectedData.length} archivos combinados y descargando ...`,
        didOpen: (toast) => {
          toast.addEventListener('mouseenter', Swal.stopTimer)
          toast.addEventListener('mouseleave', Swal.resumeTimer)
        }
      });

    } catch (e) {
      console.error(e);
      await MySwal.fire({
        icon: 'error',
        title: 'Error al descargar',
        text: 'Ocurrió un error al combinar los archivos. Revisa la consola.'
      });
    }
  };


  const handleDeleteSeleccionados = async () => {
    if (selectedData.length === 0) {
      await MySwal.fire({
        icon: 'info',
        title: 'Sin selección',
        text: 'Selecciona al menos un archivo para eliminar.'
      });
      return;
    }

    const confirmMsg = selectedData.length === 1
      ? `¿Eliminar “${selectedData[0].archivo}”?`
      : `¿Eliminar los siguientes archivos?\n- ${selectedData.map(f => f.archivo).join('\n- ')}`;

    const result = await MySwal.fire({
      title: 'Confirmar eliminación',
      html: `<pre style="text-align:left">${confirmMsg}</pre>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`${BACKEND_URL}/api/informes`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: selectedData.map(f => f.archivo)
        })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Servidor respondió con ${res.status}: ${text}`);
      }

      const { resultados } = await res.json();
      const eliminados = resultados.filter(r => r.success).map(r => r.file);

      setRecords(prev => prev.filter(r => !eliminados.includes(r.archivo)));

      await MySwal.fire({
        icon: eliminados.length > 0 ? 'success' : 'info',
        title: eliminados.length > 0 ? 'Eliminado' : 'Sin cambios',
        text: eliminados.length > 0
          ? `✅ Eliminados: ${eliminados.length} archivo(s)`
          : 'No se logró eliminar ningún archivo.'
      });

    } catch (err) {
      console.error('❌ Error en eliminación masiva:', err);
      await MySwal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error eliminando archivos. Revisa consola.'
      });
    }
  };


  const generatePageNumbers = () => {
    const currentPage = table.getState().pagination.pageIndex
    const totalPages = table.getPageCount()
    const pages = []

    if (totalPages <= 7) {
      // Si hay 7 páginas o menos, mostrar todas
      for (let i = 0; i < totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Lógica para páginas cuando hay más de 7
      if (currentPage <= 3) {
        // Mostrar las primeras 5 páginas
        for (let i = 0; i < 5; i++) {
          pages.push(i)
        }
        pages.push('ellipsis')
        pages.push(totalPages - 1)
      } else if (currentPage >= totalPages - 4) {
        // Mostrar las últimas 5 páginas
        pages.push(0)
        pages.push('ellipsis')
        for (let i = totalPages - 5; i < totalPages; i++) {
          pages.push(i)
        }
      } else {
        // Mostrar páginas alrededor de la actual
        pages.push(0)
        pages.push('ellipsis')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i)
        }
        pages.push('ellipsis')
        pages.push(totalPages - 1)
      }
    }

    return pages
  }

  const pageInfo = {
    currentPage: table.getState().pagination.pageIndex + 1,
    totalPages: table.getPageCount(),
    pageSize: table.getState().pagination.pageSize,
    totalRows: table.getFilteredRowModel().rows.length,
    startRow: table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1,
    endRow: Math.min(
      (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
      table.getFilteredRowModel().rows.length
    )
  }

  return (
    <>
      <div className="pb-7">
        <div className="flex flex-wrap gap-5 items-center justify-between">
          <div className="flex items-center">
            <label htmlFor="table-search" className="sr-only">Search</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Buscar elementos..."
                value={filtering}
                id='table-search'
                onChange={e => setFiltering(e.target.value)}
                className="block p-2 ps-10 text-sm text-gray-900 border border-gray-300 rounded-lg w-80 bg-gray-50 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              />
            </div>
          </div>
          <div className="relative inline-block text-left">
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="inline-flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
              id="dropdownActionButton"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              Acciones ({selectedData.length})
              <svg
                className="w-5 h-5 ml-2 -mr-1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10
                         10.94l3.71-3.71a.75.75 0 
                         111.06 1.06l-4.24 4.24a.75.75 0 
                         01-1.06 0L5.21 8.27a.75.75 0 
                         01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {dropdownOpen && (
              <div
                id="dropdownAction"
                className="z-10 mt-2 origin-top-right absolute right-0 w-44 bg-white divide-y divide-gray-100 rounded-lg shadow-sm dark:bg-gray-700 dark:divide-gray-600"
                role="menu"
                aria-orientation="vertical"
                aria-labelledby="dropdownActionButton"
              >
                <ul
                  className="py-1 text-sm text-gray-700 dark:text-gray-200"
                  role="none"
                >
                  <li>
                    <button
                      onClick={() => {
                        handleDownloadSeleccionados();
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                      role="menuitem"
                    >
                      Descargar
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        handleDeleteSeleccionados();
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white"
                      role="menuitem"
                    >
                      Eliminar
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
      <FadeContent
        blur={true}
        duration={2300}
        slideDirection="up"
        slideDistance={15}
        easing="cubic-bezier(0.4, 0, 0.2, 1)"
        initialOpacity={0}>
        <div className='overflow-x-auto shadow-md sm:rounded-lg'>

          <table className='max-w-screen-xl w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400 table-fixed mx-auto'>
            <thead className='text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400'>
              {table.getHeaderGroups().map(hg => (
                <tr key={hg.id}>
                  {hg.headers.map(header => (
                    <th
                      className={`px-6 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 ${header.column.columnDef.meta?.className || ''}`}
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {header.column.getIsSorted() === 'asc' ? (
                        <i className="fas fa-sort-up ml-2" />
                      ) : header.column.getIsSorted() === 'desc' ? (
                        <i className="fas fa-sort-down ml-2" />
                      ) : null}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            {loading ? (
              <tbody>
                <tr>
                  <td colSpan={columns.length} className="text-center py-4">
                    Cargando datos...
                  </td>
                </tr>
              </tbody>
            ) : (

              < tbody >
                {
                  table.getRowModel().rows.map(row => (
                    <tr className='bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600' key={row.id}>
                      {row.getVisibleCells().map(cell => (
                        <td className={`px-6 py-3 ${cell.column.columnDef.meta?.className || ''}`} key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                }
              </tbody>

            )}
            {error && (
              <tbody>
                <tr>
                  <td colSpan={columns.length} className="text-center py-4 text-red-500">
                    Error cargando datos: {error}
                  </td>
                </tr>
              </tbody>
            )}
          </table>


          <nav className="flex items-center flex-column flex-wrap md:flex-row justify-between pt-4 pb-4 px-4" aria-label="Table navigation">
            <span className="text-sm font-normal text-gray-500 dark:text-gray-400 mb-4 md:mb-0 block w-full md:inline md:w-auto">
              Mostrando <span className="font-semibold text-gray-900 dark:text-white">{pageInfo.startRow}-{pageInfo.endRow}</span> de <span className="font-semibold text-gray-900 dark:text-white">{pageInfo.totalRows}</span> registros
            </span>

            <div className="flex items-center space-x-1">
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className={`flex items-center justify-center px-3 h-8 ms-0 leading-tight rounded-s-lg border border-gray-300 ${!table.getCanPreviousPage()
                  ? 'text-gray-300 bg-gray-100 cursor-not-allowed dark:bg-gray-700 dark:text-gray-600'
                  : 'text-gray-500 bg-white hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white'
                  }`}
              >
                Anterior
              </button>

              {generatePageNumbers().map((pageNum, index) => {
                if (pageNum === 'ellipsis') {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      className="flex items-center justify-center px-3 h-8 leading-tight text-gray-500 bg-white border border-gray-300 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
                    >
                      ...
                    </span>
                  )
                }

                const isCurrentPage = pageNum === table.getState().pagination.pageIndex

                return (
                  <button
                    key={pageNum}
                    onClick={() => table.setPageIndex(pageNum)}
                    className={`flex items-center justify-center px-3 h-8 leading-tight border border-gray-300 ${isCurrentPage
                      ? 'text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-700 dark:text-white'
                      : 'text-gray-500 bg-white hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white'
                      }`}
                  >
                    {pageNum + 1}
                  </button>
                )
              })}

              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className={`flex items-center justify-center px-3 h-8 leading-tight rounded-e-lg border border-gray-300 ${!table.getCanNextPage()
                  ? 'text-gray-300 bg-gray-100 cursor-not-allowed dark:bg-gray-700 dark:text-gray-600'
                  : 'text-gray-500 bg-white hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white'
                  }`}
              >
                Siguiente
              </button>
            </div>
          </nav>
        </div >
      </FadeContent>
    </>
  )
}

export default Table