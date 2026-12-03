import Button from "./Button";
import Select from "./Select";

const perPageOptions = [
  ...Array.from({ length: 10 }, (_, index) => index + 1),
  ...Array.from({ length: 9 }, (_, index) => (index + 2) * 10),
].map((value) => ({
  value: String(value),
  label: String(value),
}));

export default function TablePagination({
  firstItem,
  lastItem,
  totalItems,
  label,
  page,
  pages,
  totalPages,
  perPage,
  onPageChange,
  onPerPageChange,
  handlePerPageChange,
}) {
  const changePerPage = onPerPageChange || handlePerPageChange;

  return (
    <div className="flex flex-col gap-3 border-t border-[#DFE5DF] px-4 py-3 text-sm text-[#647067] lg:flex-row lg:items-center lg:justify-between">
      <p>
        Showing {firstItem} to {lastItem} of {totalItems} {label}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        {changePerPage && (
          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap text-xs font-medium text-[#647067]">
              Rows per page
            </span>
            <div className="w-20">
              <Select
                value={String(perPage)}
                onChange={(event) => changePerPage(event.target.value)}
                options={perPageOptions}
                placeholder=""
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-1">
          <Button
            type="button"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
            variant="plain"
            size="sm"
            className="!font-medium hover:bg-[#EDF2ED] disabled:opacity-40"
          >
            Previous
          </Button>
          {pages.map((pageNumber) => (
            <Button
              key={pageNumber}
              variant="plain"
              size="iconSm"
              aria-label={"Page " + pageNumber}
              aria-current={page === pageNumber ? "page" : undefined}
              type="button"
              onClick={() => onPageChange(pageNumber)}
              className={`h-8 w-8 cursor-pointer rounded-lg text-sm font-semibold transition ${
                page === pageNumber
                  ? "bg-[#345C48] text-white"
                  : "hover:bg-[#345C48]  hover:text-white"
              }`}
            >
              {pageNumber}
            </Button>
          ))}
          <Button
            type="button"
            disabled={page === totalPages || totalPages === 0}
            onClick={() => onPageChange(page + 1)}
            variant="plain"
            size="sm"
            className="!font-medium hover:bg-[#EDF2ED] disabled:opacity-40"
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
