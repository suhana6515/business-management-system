import * as React from "react";
import Box from "@mui/material/Box";
import AdminNavBar from "./AdminNavBar";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import AdminSidebar from "./AdminSidebar";
import TablePagination from "@mui/material/TablePagination";
import Chip from "@mui/material/Chip";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import TableContainer from "@mui/material/TableContainer";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";

const cards = [
  {
    id: 1,
    title: "Earnings",
    description: "2000",
  },
  {
    id: 2,
    title: "Orders",
    description: "10",
  },
  {
    id: 3,
    title: "Low Stock Items",
    description: "1",
  },
];

const columns = [
  { id: "product", label: "Product", minWidth: 180 },
  { id: "orderId", label: "Order ID", minWidth: 120 },
  { id: "name", label: "Name", minWidth: 150 },
  { id: "payment", label: "Payment", minWidth: 120 },
  { id: "fulfillment", label: "Fulfillment", minWidth: 140 },
];

const rows = [
  {
    orderId: "#ORD001",
    product: "Floral Sticker",
    name: "John Doe",
    payment: "Paid",
    fulfillment: "Fulfilled",
  },
  {
    orderId: "#ORD002",
    product: "Custom Sticker",
    name: "Jane Smith",
    payment: "Pending",
    fulfillment: "Unfulfilled",
  },
  {
    orderId: "#ORD003",
    product: "Name Tag",
    name: "Alex Johnson",
    payment: "Paid",
    fulfillment: "Processing",
  },
  {
    orderId: "#ORD004",
    product: "Logo Sticker",
    name: "Sarah Wilson",
    payment: "Paid",
    fulfillment: "Fulfilled",
  },
];

export default function AdminDashboardPage() {
  const [selectedCard, setSelectedCard] = React.useState(0);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Paid":
      case "Fulfilled":
        return "success";
      case "Pending":
      case "Processing":
        return "warning";
      case "Unfulfilled":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <>
      <div>
        <AdminNavBar />
        <AdminSidebar />
      </div>

      <Box
        sx={{
          ml: "250px",
          mt: "64px",
          p: 3,
          boxSizing: "border-box",
          minHeight: "100vh",
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100px",
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 3,
            mb: 4,
            mt: 6,
          }}
        >
          {cards.map((card, index) => (
            <Card key={card.id}>
              <CardActionArea
                onClick={() => setSelectedCard(index)}
                data-active={selectedCard === index ? "" : undefined}
                sx={{
                  height: "100%",
                }}
              >
                <CardContent>
                  <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>
                    {card.title}
                  </Typography>

                  <Typography
                    sx={{ fontSize: "20px", color: "text.secondary" }}
                  >
                    {card.description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>

        <Box sx={{ mb: 6, mt: 12 }}>
          <Typography
            sx={{
              fontSize: "17px",
              fontWeight: 600,
              color: "#252525",
              textAlign: "left",
            }}
          >
            Recent Orders
          </Typography>

          <Typography
            sx={{
              fontSize: "13px",
              color: "#888",
              mt: 0.5,
              textAlign: "left",
            }}
          >
            Overview of your latest orders
          </Typography>
        </Box>
        <Paper
          elevation={0}
          sx={{
            mb: 2,
          }}
        >
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f8f9fa" }}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      sx={{
                        minWidth: column.minWidth,
                        py: 2,
                        fontSize: "13px",
                        fontWeight: 600,
                        color: "#555",
                        backgroundColor: "#f8f9fa",
                        borderTop: "1px solid #eee",
                      }}
                    >
                      {column.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {rows
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <TableRow
                      hover
                      key={row.orderId}
                      sx={{
                        "&:hover": {
                          backgroundColor: "#fafafa",
                        },
                        "&:last-child td": {
                          borderBottom: 0,
                        },
                      }}
                    >
                      {columns.map((column) => {
                        const value = row[column.id];

                        return (
                          <TableCell
                            key={column.id}
                            sx={{
                              py: 2,
                              fontSize: "14px",
                              color: "#444",
                            }}
                          >
                            {column.id === "payment" ||
                            column.id === "fulfillment" ? (
                              <Chip
                                label={value}
                                size="small"
                                color={getStatusColor(value)}
                                variant="outlined"
                                sx={{
                                  fontSize: "12px",
                                  fontWeight: 500,
                                  borderRadius: "6px",
                                }}
                              />
                            ) : column.id === "orderId" ? (
                              <Typography
                                component="span"
                                sx={{
                                  fontSize: "13px",
                                  fontWeight: 600,
                                  color: "#555",
                                }}
                              >
                                {value}
                              </Typography>
                            ) : (
                              value
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={rows.length}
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
      </Box>
    </>
  );
}
