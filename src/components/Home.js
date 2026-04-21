import React, { useState, useEffect } from "react";
import Button from 'react-bootstrap/Button';
import axios from "axios";
import Table from "react-bootstrap/Table";
import Modal from "react-bootstrap/Modal";
import { useNavigate } from "react-router-dom";
import Spinner from 'react-bootstrap/Spinner';
import '../styles/NavScroll.css';
import '../styles/App.css';

const API_URL = "https://api.polygon.io/v3/reference/tickers"
//const API_KEY = "19T3x8ImOxdXlhCqArDPanS2IIlSBDrG"
const API_KEY = process.env.REACT_APP_POLYGON_API_KEY;



function Home({ search, setSearch, companies, addCompany, deleteCompany, loading}){
    console.log(companies);
    const [companyDetails, setCompanyDetails] = useState(null);
    const [showModal, setShowModal] = useState(false);  // State to control modal visibility
    const [error, setError] = useState(null);  // State to store any error messages
    const navigate = useNavigate(); // Initialize useNavigate

    // Function to navigate to StockDetails page with ticker
    const handleViewCompany = (ticker) => {
        navigate(`/stock/${ticker}`);  // Navigate to /stock/ticker
    };

    // Handle closing the modal
    const handleClose = () => {
        setSearch('');
        setShowModal(false);
    }

    // Handle showing the modal
    const handleShow = () => setShowModal(true);

    useEffect(() => {
        if (search) {
          // Function to make API call using Axios to search for the symbol
          console.log("Search for ticker ", search);
          const fetchCompanyDetails = async () => {
            try {
                const response = await axios.get(`${API_URL}/${search}`, {
                    params: { apiKey: API_KEY }
                });
                console.log(response.data);

                if (response.data && response.data.results) {
                    console.log(response.data.results);
                    setCompanyDetails(response.data.results);  // Store company details if found
                    setError(null);
                } else {
                    setCompanyDetails(null);  // Reset if no results
                    setError("Company not found.");
                    console.log("Company not found.");
                }
            } catch (error) {
                console.log("Error fetching company data:", error);
                setCompanyDetails(null);  // Handle error by resetting company details
                setError("Error fetching company data.");
            } finally {
                console.log("Finally executed.");
                handleShow(); // Open the modal after search completes.
            }
          };
    
          fetchCompanyDetails();  // Call the function
        }
    }, [search]);

    /* Function to add the symbol selected to the companies*/
    const handleAddCompany = () => {
        if (companyDetails) {
            addCompany(companyDetails);  //Add the company to the list
            setCompanyDetails(null);  // Clear the company details after adding.
            setSearch('');
            handleClose(); // Close the modal after adding.
        }
    };

    return(
        <div>
            <div className="page-header">
                <h4>Your Portfolio</h4>
                <h1>Stock Watchlist</h1>
            </div>
            {loading ? (
                <Spinner animation="border" role="status" style={{ color: '#3b82f6' }}>
                  <span className="visually-hidden">Loading...</span>
                </Spinner>
            ) : (
                <div className="table-wrapper">
                <Table striped bordered hover variant="dark" style={{ marginBottom: 0 }}>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Ticker Symbol</th>
                            <th>Company Name</th>
                            <th>Industry</th>
                            <th>City</th>
                            <th>State</th>
                            <th>Market</th>
                            <th>Market Cap</th>
                            <th>Detail</th>
                            <th>Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {companies.length > 0 ? (
                            companies.map((company, index) => (
                                <tr key={index}>
                                    <td>{index + 1}</td>
                                    <td>{company.ticker}</td>
                                    <td>{company.name}</td>
                                    <td>{company.sic_description || "N/A"}</td>
                                    <td>{company.address ? company.address.city : "N/A"}</td>
                                    <td>{company.address ? company.address.state : "N/A"}</td>
                                    <td>{company.market || "N/A"}</td>
                                    <td>
                                        {company.market_cap
                                        ? `$${company.market_cap.toLocaleString()}`
                                        : 'N/A'}
                                    </td>
                                    <td>
                                        <Button className="btn-blue" onClick={ () => handleViewCompany(company.ticker)}>View</Button>
                                    </td>
                                    <td>
                                        <Button variant="outline-danger" size="sm" onClick={ () => deleteCompany(company.ticker)}>
                                            Remove
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="10" style={{ textAlign: "center" }}>No companies added yet</td>
                            </tr>
                        )};
                        
                    </tbody>
                </Table>
                </div>
            )}

            {/* Modal to display search result or error */}
            <Modal show={showModal} onHide={handleClose} contentClassName="modal-blue">
                <Modal.Header closeButton style={{ background: '#0d1526', borderColor: '#1e3a5f', color: '#e2e8f0' }}>
                    <Modal.Title style={{ color: error ? '#f87171' : '#60a5fa' }}>
                        {error ? "Ticker Not Found" : "Stock Found"}
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body style={{ background: '#0d1a2e', color: '#cbd5e1' }}>
                    {error ? (
                        <p style={{ color: '#f87171' }}>{error}</p>
                    ) : (
                        companyDetails && (
                            <div>
                                <p><span style={{ color: '#94a3b8' }}>Company:</span> <strong style={{ color: '#e2e8f0' }}>{companyDetails.name}</strong></p>
                                <p><span style={{ color: '#94a3b8' }}>Ticker:</span> <strong style={{ color: '#60a5fa' }}>{companyDetails.ticker}</strong></p>
                                <p><span style={{ color: '#94a3b8' }}>Market:</span> {companyDetails.market || "N/A"}</p>
                            </div>
                        )
                    )}
                </Modal.Body>

                <Modal.Footer style={{ background: '#0d1526', borderColor: '#1e3a5f' }}>
                    {error ? (
                        <Button variant="outline-secondary" onClick={handleClose}>Close</Button>
                    ) : (
                        <Button className="btn-blue" onClick={handleAddCompany}>Add to Watchlist</Button>
                    )}
                </Modal.Footer>
            </Modal>
        </div>
    )
}
export default Home;