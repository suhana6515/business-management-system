import * as React from "react";
import { useMemo } from "react";

function descendingComparator(a, b, orderBy, columns) {
  const column = columns.find((col) => col.id === orderBy);
  const valueA = column?.sortValue ? column.sortValue(a) : a[orderBy];
  const valueB = column?.sortValue ? column.sortValue(b) : b[orderBy];
  if (valueB < valueA) return -1;
  if (valueB > valueA) return 1;
  return 0;
}

export function useSort(
  data,
  columns,
  defaultOrder = "asc",
  defaultOrderBy = "",
) {
  const [order, setOrder] = React.useState(defaultOrder);
  const [orderBy, setOrderBy] = React.useState(defaultOrderBy);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedData = useMemo(() => {
    if (!orderBy) return data;
    const comprator =
      order === "desc"
        ? (a, b) => descendingComparator(a, b, orderBy, columns)
        : (a, b) => -descendingComparator(a, b, orderBy, columns);

    return [...data].sort(comprator);
  }, [data, columns, order, orderBy]);

  return {
    order,
    orderBy,
    sortedData,
    handleRequestSort,
  };
}
