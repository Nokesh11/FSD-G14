import React from "react";
import axios from "axios";
import { useTable } from "react-table";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  IconButton,
  Checkbox,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import useMediaQuery from "@mui/material/useMediaQuery";

export default function FTicketTable() {
  const [tabIndex, setTabIndex] = React.useState(0);
  const [pendingRows, setPendingRows] = React.useState([]);
  const [completedRows, setCompletedRows] = React.useState([]);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [newTicket, setNewTicket] = React.useState({
    title: "",
    description: "",
    recipient: "",
  });

  const columns = React.useMemo(
    () => [
      {
        Header: "Complete",
        id: "complete", // Add unique id
        accessor: (row) => row.status === "Closed", // Derive from status
        Cell: ({ row }) => (
          <Checkbox
            checked={row.original.status === "Closed"}
            onChange={() => handleTicketComplete(row.original)}
            sx={{ color: "#904dd3", "&.Mui-checked": { color: "#904dd3" } }}
          />
        )
      },
      { Header: "Serial Number", accessor: "serial" },
      { Header: "Status", accessor: "status" },
      { Header: "Title", accessor: "title" },
      { Header: "Description", accessor: "description" },
      { Header: "Recipient", accessor: "recipient" },
    ],
    []
  );

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${process.env.REACT_APP_BASE_URL}/ticket/get-tickets`);
      // Ensure response.data is an array before filtering
      const tickets = Array.isArray(response.data) ? response.data : [];
      const pendingTickets = tickets.filter(ticket => ticket.status !== "Closed");
      const completedTickets = tickets.filter(ticket => ticket.status === "Closed");
      setPendingRows(pendingTickets);
      setCompletedRows(completedTickets);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchTickets();
  }, []);

  const handleTicketComplete = async (ticket) => {
    try {
      await axios.patch(`${process.env.REACT_APP_BASE_URL}/ticket/update-ticket-status/${ticket.serial}`, {
        status: "Closed"
      });
      
      const updatedPendingRows = pendingRows.filter(row => row.serial !== ticket.serial);
      const updatedTicket = { ...ticket, status: "Closed" };
      setPendingRows(updatedPendingRows);
      setCompletedRows([...completedRows, updatedTicket]);
    } catch (error) {
      console.error("Error updating ticket status:", error);
    }
  };

  const isSmallScreen = useMediaQuery("(max-width:730px)");

  const handleTabChange = (index) => {
    setTabIndex(index);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setNewTicket((prevTicket) => ({ ...prevTicket, [name]: value }));
  };

  const TableComponent = ({ data }) => {
    const tableInstance = useTable({
      columns,
      data: data || []
    });

    const {
      getTableProps,
      getTableBodyProps,
      headerGroups,
      rows,
      prepareRow
    } = tableInstance;

    if (isLoading) {
      return <div>Loading tickets...</div>;
    }

    if (!data || !rows.length) {
      return <div>No tickets available</div>;
    }

    return (
      <table {...getTableProps()} style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          {headerGroups.map((headerGroup) => {
            const { key: headerGroupKey, ...headerGroupProps } = headerGroup.getHeaderGroupProps();
            return (
              <tr key={headerGroupKey} {...headerGroupProps}>
                {headerGroup.headers.map((column) => {
                  const { key: columnKey, ...columnProps } = column.getHeaderProps();
                  return (
                    <th
                      key={columnKey}
                      {...columnProps}
                      style={{
                        padding: "10px",
                        borderBottom: "1px solid #ddd",
                        backgroundColor: "#f5f5f5",
                        textAlign: "left",
                        color: "black",
                      }}
                    >
                      {column.render("Header")}
                    </th>
                  );
                })}
              </tr>
            );
          })}
        </thead>
        <tbody {...getTableBodyProps()}>
          {rows.map((row) => {
            prepareRow(row);
            const { key: rowKey, ...rowProps } = row.getRowProps();
            return (
              <tr key={rowKey} {...rowProps}>
                {row.cells.map((cell) => {
                  const { key: cellKey, ...cellProps } = cell.getCellProps();
                  return (
                    <td
                      key={cellKey}
                      {...cellProps}
                      style={{
                        padding: "10px",
                        borderBottom: "1px solid #ddd",
                        color: "black",
                      }}
                    >
                      {cell.render("Cell")}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  axios.defaults.withCredentials = true;
  
  const handleSubmit = async () => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_BASE_URL}/ticket/create-ticket`, {
        body: newTicket.description,
        toID: newTicket.recipient,
        title: newTicket.title
      });
      await fetchTickets();
      setOpenDialog(false);
      setNewTicket({ title: "", description: "", recipient: "" });
    } catch (error) {
      console.error("Error adding new ticket:", error);
    }
  };

  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => setOpenDialog(false);

  return (
    <div style={styles.card}>
      {isSmallScreen ? (
        <IconButton
          onClick={handleOpenDialog}
          sx={{
            position: "absolute",
            top: "10px",
            right: "10px",
            zIndex: 1000,
            backgroundColor: "#904dd3",
            color: "#fff",
          }}
        >
          <AddIcon />
        </IconButton>
      ) : (
        <Button
          variant="contained"
          onClick={handleOpenDialog}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            zIndex: 1000,
            backgroundColor: "#904dd3",
            color: "#fff",
            borderRadius: "5px",
          }}
        >
          Add New Ticket
        </Button>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Add New Ticket</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            type="text"
            fullWidth
            name="title"
            value={newTicket.title}
            onChange={handleInputChange}
          />
          <TextField
            margin="dense"
            label="Description"
            type="text"
            fullWidth
            multiline
            rows={4}
            name="description"
            value={newTicket.description}
            onChange={handleInputChange}
          />
          <TextField
            margin="dense"
            label="Recipient"
            type="text"
            fullWidth
            name="recipient"
            value={newTicket.recipient}
            onChange={handleInputChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={handleSubmit} color="secondary">
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      <div>
        <Button
          onClick={() => handleTabChange(0)}
          style={{
            backgroundColor: tabIndex === 0 ? "#904dd3" : "#f5f5f5",
            color: tabIndex === 0 ? "#fff" : "#000",
            marginRight: "10px",
          }}
        >
          Pending Tickets
        </Button>
        <Button
          onClick={() => handleTabChange(1)}
          style={{
            backgroundColor: tabIndex === 1 ? "#904dd3" : "#f5f5f5",
            color: tabIndex === 1 ? "#fff" : "#000",
          }}
        >
          Completed Tickets
        </Button>
      </div>

      {tabIndex === 0 && <TableComponent data={pendingRows} />}
      {tabIndex === 1 && <TableComponent data={completedRows} />}
    </div>
  );
}

const styles = {
  card: {
    width: "100%",
    height: "100%",
    position: "relative",
    padding: "20px",
    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
    borderRadius: "10px",
    backgroundImage: "linear",
  },
};