import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Popover from "@mui/material/Popover";
import Select from "@mui/material/Select";
import * as React from "react";
import FilterListIcon from "@mui/icons-material/FilterList";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";

export default function Filter({
  filterValue,
  filterColumn,
  fromDate,
  toDate,
  columns = [],
  onColumnChange,
  onFilterValueChange,
  onFromDateChange,
  onToDateChange,
  onClearFilter,
  filterOperator,
  onOperatorChange,
}) {
  const [filterAnchorEl, setFilterAnchorEl] = React.useState(null);

  const hasActiveFilter = Boolean(filterValue || fromDate || toDate);

  const handleOpenFilter = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleCloseFilter = () => {
    setFilterAnchorEl(null);
  };

  const selectedColumn = columns.find(
    (column) => column.value === filterColumn,
  ) || { type: "date" };

  return (
    <>
      <IconButton onClick={handleOpenFilter}>
        <Badge color="primary" variant="dot" invisible={!hasActiveFilter}>
          <FilterListIcon />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        onClose={handleCloseFilter}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Box
          sx={{
            p: 2.5,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            minWidth: 260,
          }}
        >
          {columns.length > 0 && (
            <FormControl size="small" fullWidth>
              <InputLabel>Column</InputLabel>
              <Select
                value={filterColumn}
                label="Column"
                onChange={onColumnChange}
              >
                {columns.map((column) => (
                  <MenuItem key={column.value} value={column.value}>
                    {column.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {selectedColumn.type === "select" ? (
            <FormControl size="small" fullWidth>
              <InputLabel>{selectedColumn.label}</InputLabel>
              <Select
                value={filterValue}
                label={selectedColumn.label}
                onChange={onFilterValueChange}
              >
                <MenuItem value="">All</MenuItem>
                {selectedColumn.options.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          ) : selectedColumn.type === "number" ? (
            <Box sx={{ display: "flex", gap: 1, flexDirection: "row" }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Operator</InputLabel>
                <Select
                  value={filterOperator}
                  label="Operator"
                  onChange={onOperatorChange}
                >
                  <MenuItem value="=">=</MenuItem>
                  <MenuItem value="<">&lt;</MenuItem>
                  <MenuItem value=">">&gt;</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Quantity"
                type="number"
                size="small"
                value={filterValue}
                onChange={onFilterValueChange}
                slotProps={{ htmlInput: { min: 0, step: 1 } }}
              />
            </Box>
          ) : (
            <Box sx={{ display: "flex", gap: 1, flexDirection: "column" }}>
              <Box
                sx={{ display: "flex", flexDirection: "row", gap: 1, flex: 1 }}
              >
                <TextField
                  label="From"
                  type="date"
                  size="small"
                  fullWidth
                  value={fromDate}
                  onChange={onFromDateChange}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  label="To"
                  type="date"
                  size="small"
                  fullWidth
                  value={toDate}
                  onChange={onToDateChange}
                  slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { min: fromDate || undefined },
                  }}
                />
              </Box>
              {hasActiveFilter && (
                <Button variant="outlined" size="small" onClick={onClearFilter}>
                  Clear Filter
                </Button>
              )}
            </Box>
          )}
        </Box>
      </Popover>
    </>
  );
}
