import { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Table,
  Modal,
  Form,
  Alert,
  Nav,
  InputGroup,
  Badge
} from "react-bootstrap";
import { PencilSquare, Trash, Search, Download } from "react-bootstrap-icons";
import * as XLSX from 'xlsx';
import logo from "../assets/logo.png";

// Import mock data files
import mockOfficials from "../data/mockOfficialsData.json";
import mockRiskData from "../data/mockRiskData.json";
import mockClearanceData from "../data/mockClearanceData.json";

function MainAdmin({ currentUser }) {
  // State management
  const [activeTab, setActiveTab] = useState("clearance");
  const [officials, setOfficials] = useState([]);
  const [risks, setRisks] = useState([]);
  const [clearanceRequests, setClearanceRequests] = useState([]);
  const [filteredClearanceRequests, setFilteredClearanceRequests] = useState([]);
  
  const [loading, setLoading] = useState({
    officials: true,
    risks: true,
    clearance: true
  });
  const [error, setError] = useState({
    officials: null,
    risks: null,
    clearance: null
  });

  // Form state
  const [showModal, setShowModal] = useState(false);
  const [formMode, setFormMode] = useState("add");
  const [editingIndex, setEditingIndex] = useState(null);
  const [formError, setFormError] = useState(null);
  const [officialForm, setOfficialForm] = useState({
    officialId: "",
    firstName: "",
    lastName: "",
    profession: "",
    education: "",
    department: "",
    email: "",
    phone: "",
    username: "",
    password: "",
  });

  // Search states
  const [officialSearch, setOfficialSearch] = useState("");
  const [riskSearch, setRiskSearch] = useState("");
  const [clearanceYearFilter, setClearanceYearFilter] = useState("");

  // Summary data
  const [summary, setSummary] = useState({
    totalOfficials: 0,
    studentsAtRisk: 0,
    clearanceRequests: 0,
  });

  // Fetch officials data
  const fetchOfficials = async () => {
    try {
      setLoading(prev => ({ ...prev, officials: true }));
      setError(prev => ({ ...prev, officials: null }));
      
      await new Promise(resolve => setTimeout(resolve, 300));
      const data = mockOfficials.officials || [];
      setOfficials(data);
      setSummary(prev => ({ ...prev, totalOfficials: data.length }));
      localStorage.setItem("officials", JSON.stringify(data));
    } catch (err) {
      setError(prev => ({ ...prev, officials: "Failed to load officials" }));
      console.error("Error fetching officials:", err);
    } finally {
      setLoading(prev => ({ ...prev, officials: false }));
    }
  };

  // Fetch risks data
  const fetchRisks = async () => {
    try {
      setLoading(prev => ({ ...prev, risks: true }));
      setError(prev => ({ ...prev, risks: null }));
      
      await new Promise(resolve => setTimeout(resolve, 300));
      const data = mockRiskData.risks || [];
      setRisks(data);
      setSummary(prev => ({ ...prev, studentsAtRisk: data.length }));
      localStorage.setItem("risks", JSON.stringify(data));
    } catch (err) {
      setError(prev => ({ ...prev, risks: "Failed to load risk data" }));
      console.error("Error fetching risks:", err);
    } finally {
      setLoading(prev => ({ ...prev, risks: false }));
    }
  };

  // Fetch clearance requests
  const fetchClearanceRequests = async () => {
    try {
      setLoading(prev => ({ ...prev, clearance: true }));
      setError(prev => ({ ...prev, clearance: null }));
      
      await new Promise(resolve => setTimeout(resolve, 300));
      const data = mockClearanceData.clearanceRequests || [];
      setClearanceRequests(data);
      setFilteredClearanceRequests(data);
      setSummary(prev => ({ ...prev, clearanceRequests: data.length }));
    } catch (err) {
      setError(prev => ({ ...prev, clearance: "Failed to load clearance data" }));
      console.error("Error fetching clearance requests:", err);
    } finally {
      setLoading(prev => ({ ...prev, clearance: false }));
    }
  };

  // Load initial data
  useEffect(() => {
    fetchOfficials();
    fetchRisks();
    fetchClearanceRequests();
  }, []);

  // Filter clearance requests by year
  useEffect(() => {
    if (clearanceYearFilter) {
      const filtered = clearanceRequests.filter(request => 
        request.year.toString() === clearanceYearFilter
      );
      setFilteredClearanceRequests(filtered);
    } else {
      setFilteredClearanceRequests(clearanceRequests);
    }
  }, [clearanceYearFilter, clearanceRequests]);

  // CRUD operations for officials
  const openAddModal = () => {
    setFormMode("add");
    setOfficialForm({
      officialId: "",
      firstName: "",
      lastName: "",
      profession: "",
      education: "",
      department: "",
      email: "",
      phone: "",
      username: "",
      password: "",
    });
    setShowModal(true);
  };

  const openEditModal = (index) => {
    setFormMode("edit");
    setEditingIndex(index);
    setOfficialForm(officials[index]);
    setShowModal(true);
  };

  const handleDelete = (index) => {
    if (window.confirm("Are you sure you want to delete this official?")) {
      const updatedList = [...officials];
      updatedList.splice(index, 1);
      setOfficials(updatedList);
      localStorage.setItem("officials", JSON.stringify(updatedList));
      setSummary(prev => ({ ...prev, totalOfficials: updatedList.length }));
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setOfficialForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!officialForm.officialId.trim() || !officialForm.firstName.trim()) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (formMode === "add") {
      const updatedOfficials = [...officials, officialForm];
      setOfficials(updatedOfficials);
      localStorage.setItem("officials", JSON.stringify(updatedOfficials));
      setSummary(prev => ({ ...prev, totalOfficials: updatedOfficials.length }));
    } else {
      const updated = [...officials];
      updated[editingIndex] = officialForm;
      setOfficials(updated);
      localStorage.setItem("officials", JSON.stringify(updated));
    }
    setShowModal(false);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormError(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "/login";
  };

  // Filter functions
  const filteredOfficials = officials.filter(official =>
    Object.values(official).join(" ").toLowerCase()
      .includes(officialSearch.toLowerCase())
  );

  const filteredRisks = risks.filter(risk =>
    Object.values(risk).join(" ").toLowerCase()
      .includes(riskSearch.toLowerCase())
  );

  // Export functions
  const exportToCSV = (data, filename) => {
    if (data.length === 0) {
      alert("No data to export.");
      return;
    }
    const csvContent = "data:text/csv;charset=utf-8," +
      [Object.keys(data[0]).join(",")]
      .concat(data.map(row => Object.values(row).join(",")))
      .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = (data, filename) => {
    if (data.length === 0) {
      alert("No data to export.");
      return;
    }
    try {
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
      XLSX.writeFile(workbook, `${filename}.xlsx`);
    } catch (error) {
      console.error("Export error:", error);
      alert("Error exporting to Excel");
    }
  };

  return (
    <Container fluid className="p-4 admin-deparment" style={{ backgroundColor: "#f8f9fc", minHeight: "100vh" }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <img src={logo} alt="Logo" width="100" className="me-3" style={{ borderRadius:"50%",  }}/>
          <div>
            <h3 className="mb-0">Admin Panel</h3>
            <small className="text-muted">Campus Clearance Management System</small>
          </div>
        </div>
        <div className="d-flex flex-column align-items-end">
          <span className="fw-semibold text-primary">
            👤 {currentUser?.firstName || "Admin"} ({currentUser?.role || "Administrator"})
          </span>
          <Button variant="outline-danger" size="sm" className="mt-1" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h5>Total Officials</h5>
              <div className="display-4 fw-bold">{summary.totalOfficials}</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h5>Students at Risk</h5>
              <div className="display-4 fw-bold text-danger">{summary.studentsAtRisk}</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm" style={{ cursor: "pointer" }} onClick={() => setActiveTab("clearance")}>
            <Card.Body>
              <h5>Clearance Requests</h5>
              <div className="display-4 fw-bold text-success">{summary.clearanceRequests}</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Tabs */}
      <Nav variant="tabs" activeKey={activeTab} onSelect={setActiveTab}>
        <Nav.Item><Nav.Link eventKey="officials">Officials</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="risks">Risk Overview</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="clearance">Clearance</Nav.Link></Nav.Item>
      </Nav>

      {/* Officials Table */}
      {activeTab === "officials" && (
        <Card className="mt-3 shadow-sm">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <InputGroup style={{ width: "300px" }}>
                <InputGroup.Text><Search /></InputGroup.Text>
                <Form.Control
                  placeholder="Search officials..."
                  value={officialSearch}
                  onChange={(e) => setOfficialSearch(e.target.value)}
                />
              </InputGroup>
              <div>
                <Button variant="success" className="me-2" onClick={() => exportToCSV(filteredOfficials, "officials")}>
                  <Download className="me-1" /> CSV
                </Button>
                <Button variant="info" className="me-2" onClick={() => exportToExcel(filteredOfficials, "officials")}>
                  <Download className="me-1" /> Excel
                </Button>
                <Button variant="primary" onClick={openAddModal}>+ Add Official</Button>
              </div>
            </div>
            
            {loading.officials ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading officials...</p>
              </div>
            ) : error.officials ? (
              <Alert variant="danger" className="text-center">
                {error.officials}
                <Button variant="link" onClick={fetchOfficials}>Retry</Button>
              </Alert>
            ) : (
              <Table striped bordered hover responsive>
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Profession</th>
                        <th>Department</th>
                        <th>Eduction Level</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOfficials.length > 0 ? (
                    filteredOfficials.map((official, index) => (
                      <tr key={index}>
                        <td>{official.officialId}</td>
                        <td>{official.firstName}</td>
                        <td>{official.lastName}</td>
                        <td>{official.profession}</td>
                        <td>{official.department}</td>
                        <td>{official.education} </td>
                        <td>{official.email}</td>
                        <td>{official.phone}</td>
                        <td>
                          <Button size="sm" variant="outline-primary" className="me-2" onClick={() => openEditModal(index)}>
                            <PencilSquare />
                          </Button>
                          <Button size="sm" variant="outline-danger" onClick={() => handleDelete(index)}>
                            <Trash />
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="8" className="text-center">No officials found</td></tr>
                  )}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Risk Table */}
      {activeTab === "risks" && (
        <Card className="mt-3 shadow-sm">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <InputGroup style={{ width: "300px" }}>
                <InputGroup.Text><Search /></InputGroup.Text>
                <Form.Control
                  placeholder="Search risks..."
                  value={riskSearch}
                  onChange={(e) => setRiskSearch(e.target.value)}
                />
              </InputGroup>
              <div>
                <Button variant="success" className="me-2" onClick={() => exportToCSV(filteredRisks, "risks")}>
                  <Download className="me-1" /> CSV
                </Button>
                <Button variant="info" onClick={() => exportToExcel(filteredRisks, "risks")}>
                  <Download className="me-1" /> Excel
                </Button>
              </div>
            </div>
            
            {loading.risks ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading risk data...</p>
              </div>
            ) : error.risks ? (
              <Alert variant="danger" className="text-center">
                {error.risks}
                <Button variant="link" onClick={fetchRisks}>Retry</Button>
              </Alert>
            ) : (
              <Table striped bordered hover responsive>
                <thead className="table-light">
                  <tr>
                    <th>First Name</th>
                    <th>Last Name</th>
                    <th>Student ID</th>
                    <th>Department</th>
                    <th>Risk Case</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRisks.length > 0 ? (
                    filteredRisks.map((risk, index) => (
                      <tr key={index}>
                        <td>{risk.firstName}</td>
                        <td>{risk.lastName}</td>
                        <td>{risk.studentId}</td>
                        <td>{risk.department}</td>
                        <td>{risk.riskCase || risk.case}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="5" className="text-center">No risks found</td></tr>
                  )}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Clearance Requests Table */}
      {activeTab === "clearance" && (
        <Card className="mt-3 shadow-sm">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <InputGroup style={{ width: "300px" }}>
                <InputGroup.Text><Search /></InputGroup.Text>
                <Form.Control
                  type="number"
                  placeholder="Filter by year..."
                  value={clearanceYearFilter}
                  onChange={(e) => setClearanceYearFilter(e.target.value)}
                />
              </InputGroup>
              <div>
                <Button variant="success" className="me-2" onClick={() => exportToCSV(filteredClearanceRequests, "clearance")}>
                  <Download className="me-1" /> CSV
                </Button>
                <Button variant="info" onClick={() => exportToExcel(filteredClearanceRequests, "clearance")}>
                  <Download className="me-1" /> Excel
                </Button>
              </div>
            </div>
            
            {loading.clearance ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading clearance requests...</p>
              </div>
            ) : error.clearance ? (
              <Alert variant="danger" className="text-center">
                {error.clearance}
                <Button variant="link" onClick={fetchClearanceRequests}>Retry</Button>
              </Alert>
            ) : (
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>NO</th>
                    <th>Student ID</th>
                    <th>First Name</th>
                        <th>Last Name</th>
                        <th>Grandfather Name</th>
                        <th>Sex</th>
                        <th>Department</th>
                        
                
                        <th>year of study</th>
                        
                       

                      
                        <th>Semester</th>
                           
                        <th>Reason of clearance</th>
                        <th>Acadamic year</th>
                    {/* <th>Year of application</th> */}
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClearanceRequests.length > 0 ? (
                    filteredClearanceRequests.map((request, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{request.studentId}</td>
                        <td>{request.firstName}</td>
                        <td>{request.lastName}</td>
                        <td>{request.grandFatherName}</td>
                        <td>{request.sex}</td>
                        <td>{request.department}</td>
                        <td>{request.acadamicYear}</td>
                        
                        <td>{request.semester || request.semister}</td>
                        <td>{request.reason}</td>
                        <td>{request.year}</td>
                        <td>
                          <Badge bg={
                            request.status === 'Approved' ? 'success' : 
                            request.status === 'Pending' ? 'warning' : 'secondary'
                          }>
                            {request.status}
                          </Badge>
                        </td>
                        <td>{request.date}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center">
                        No requests found{clearanceYearFilter ? ` for ${clearanceYearFilter}` : ''}
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Official Form Modal */}
      <Modal show={showModal} onHide={closeModal} centered backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>{formMode === "add" ? "Add" : "Edit"} Official</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {formError && <Alert variant="danger">{formError}</Alert>}
          <Form onSubmit={handleFormSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Official ID</Form.Label>
              <Form.Control
                type="text"
                name="officialId"
                value={officialForm.officialId}
                onChange={handleFormChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>First Name</Form.Label>
              <Form.Control
                type="text"
                name="firstName"
                value={officialForm.firstName}
                onChange={handleFormChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Last Name</Form.Label>
              <Form.Control
                type="text"
                name="lastName"
                value={officialForm.lastName}
                onChange={handleFormChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Department</Form.Label>
              <Form.Control
                type="text"
                name="department"
                value={officialForm.department}
                onChange={handleFormChange}
                required
              />
            </Form.Group>
            <Button type="submit" variant="primary" className="w-100">
              {formMode === "add" ? "Add" : "Update"} Official
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default MainAdmin;