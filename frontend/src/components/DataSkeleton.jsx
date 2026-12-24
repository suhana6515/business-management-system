import Skeleton from "@mui/material/Skeleton";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";

export default function DataSkeleton({
  rowCounts = 5,
  colSpan = 1,
  variant = "table",
  cardCount = 5,
}) {
  if (variant === "product-card") {
    return Array.from({ length: cardCount }).map((_, rowIndex) => (
      <div className="product-card" key={rowIndex}>
        <Skeleton variant="rectangular" height={220} />
        <Skeleton variant="text" width={120} sx={{ mx: "auto" }} />
        <Skeleton variant="rectangle" width={120} sx={{ mx: "auto" }} />
      </div>
    ));
  }

  return Array.from({ length: rowCounts }).map((_, rowIndex) => (
    <TableRow key={rowIndex}>
      <TableCell colSpan={colSpan}>
        <Skeleton animation="wave" height={20} />
      </TableCell>
    </TableRow>
  ));
}
