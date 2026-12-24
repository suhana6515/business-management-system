import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import DataSkeleton from "./DataSkeleton";

export default function TableData({
  filteredProducts,
  filteredOrders,
  page,
  rowsPerPage,
  handleChangePage,
  handleChangeRowsPerPage,
  columns,
  getRowId,
  isLoading,
}) {
  const activeData =
    (filteredProducts?.length > 0 ? filteredProducts : filteredOrders) || [];
  return (
    <>
      <Paper
        elevation={0}
        sx={{
          mb: 2,
        }}
      >
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column.id} value={column.id}>
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <DataSkeleton
                  rowCounts={rowsPerPage}
                  colSpan={columns.length}
                />
              ) : !activeData || activeData.length === 0 ? (
                <TableRow>
                  <TableCell align="center" colSpan={columns.length}>
                    No Data Found
                  </TableCell>
                </TableRow>
              ) : (
                activeData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <TableRow key={getRowId(row)}>
                      {columns.map((column) => (
                        <TableCell key={column.id} value={column.id}>
                          {column.render(row)}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={activeData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            borderTop: "1px solid #eee",
            ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
              {
                fontSize: "13px",
                color: "#777",
              },
          }}
        />
      </Paper>
    </>
  );
}
