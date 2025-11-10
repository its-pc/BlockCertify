import React, { useState, useEffect } from 'react';
import { initWeb3, getContract, getAccount } from './web3';
import CertificateAuth from './abis/CertificateAuth.json';
import './App.css';

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  
  // Issue Certificate States
  const [studentName, setStudentName] = useState('');
  const [course, setCourse] = useState('');
  const [grade, setGrade] = useState('');
  const [issueDate, setIssueDate] = useState('');
  
  // Verify Certificate States
  const [certificateId, setCertificateId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [certificateCount, setCertificateCount] = useState(0);
  const [networkError, setNetworkError] = useState('');
  const [isIssuing, setIsIssuing] = useState(false);

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      setNetworkError('');
      const { account, contract } = await initWeb3();
      
      setAccount(account);
      setContract(contract);
      setIsConnected(true);
      
      // Load certificate count
      try {
        const count = await contract.methods.getCertificateCount().call();
        setCertificateCount(Number(count));
        console.log('Certificate count loaded:', count);
      } catch (error) {
        console.log('No certificates yet or error loading count:', error);
        setCertificateCount(0);
      }
      
    } catch (error) {
      console.error("Error connecting:", error);
      setNetworkError(error.message);
    }
  };

  // Issue New Certificate
  const issueCertificate = async (e) => {
    e.preventDefault();
    if (!contract || !studentName || !course || !grade) {
      alert('Please fill all required fields');
      return;
    }
    
    try {
      setIsIssuing(true);
      setLoading(true);
      
      const currentAccount = getAccount();
      const date = issueDate || new Date().toISOString().split('T')[0];
      
      console.log('Issuing certificate with:', {
        studentName,
        course,
        grade,
        date,
        from: currentAccount
      });
      
      const result = await contract.methods.issueCertificate(
        studentName,
        course,
        grade,
        date
      ).send({ from: currentAccount });
      
      console.log('Transaction result:', result);
      
      // Get the certificate ID from transaction receipt (if available)
      let newCertificateId = certificateCount + 1;
      
      alert(`✅ Certificate issued successfully!\nCertificate ID: ${newCertificateId}\nTransaction: ${result.transactionHash}`);
      
      // Reset form
      setStudentName('');
      setCourse('');
      setGrade('');
      setIssueDate('');
      
      // Update certificate count
      const count = await contract.methods.getCertificateCount().call();
      setCertificateCount(Number(count));
      
    } catch (error) {
      console.error("Error issuing certificate:", error);
      alert('❌ Error issuing certificate: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
      setIsIssuing(false);
    }
  };

  // Verify Certificate
  const verifyCertificate = async (e) => {
    e.preventDefault();
    if (!contract || !certificateId) {
      alert('Please enter Certificate ID');
      return;
    }
    
    try {
      setLoading(true);
      const id = parseInt(certificateId);
      
      if (isNaN(id) || id <= 0) {
        alert('Please enter a valid Certificate ID (positive number)');
        return;
      }
      
      console.log('Verifying certificate ID:', id);
      
      const result = await contract.methods.verifyCertificate(id).call();
      
      console.log('Verification result:', result);
      
      if (result.exists) {
        setVerificationResult({
          studentName: result.studentName,
          course: result.course,
          grade: result.grade,
          issueDate: result.issueDate,
          issuer: result.issuer,
          isValid: true
        });
      } else {
        setVerificationResult({ isValid: false });
        alert('❌ Certificate not found!');
      }
      
    } catch (error) {
      console.error("Error verifying certificate:", error);
      setVerificationResult({ isValid: false });
      alert('❌ Certificate not found or error verifying!');
    } finally {
      setLoading(false);
    }
  };

  // Check connection on component mount
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' })
        .then(accounts => {
          if (accounts.length > 0) {
            connectWallet();
          }
        });
    }
  }, []);

  return (
    <div className="App">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>🎓 Blockchain Certificate Authentication</h1>
          <div className="header-stats">
            <span className="stat">Certificates: {certificateCount}</span>
            {isConnected ? (
              <div className="account-info">
                <span className="connected-dot"></span>
                {account.slice(0, 6)}...{account.slice(-4)}
              </div>
            ) : (
              <button className="connect-btn" onClick={connectWallet}>
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="main-container">
        {networkError && (
          <div className="error-banner">
            <p>{networkError}</p>
            <button onClick={connectWallet}>Retry Connection</button>
          </div>
        )}

        {!isConnected ? (
          <div className="welcome-section">
            <div className="welcome-card">
              <h2>Welcome to Certificate Authentication System</h2>
              <p>Securely issue and verify certificates on the blockchain</p>
              <button className="cta-button" onClick={connectWallet}>
                Connect MetaMask to Get Started
              </button>
              
            </div>
          </div>
        ) : (
          <>
            {/* Issue Certificate Section */}
            <section className="dashboard-section">
              <div className="section-card">
                <div className="section-header">
                  <h2>📜 Issue New Certificate</h2>
                  <div className="section-badge">Admin</div>
                </div>
                <form onSubmit={issueCertificate} className="certificate-form">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Student Name *</label>
                      <input
                        type="text"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Enter student full name"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Course Name *</label>
                      <input
                        type="text"
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        placeholder="Enter course name"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Grade *</label>
                      <select 
                        value={grade} 
                        onChange={(e) => setGrade(e.target.value)}
                        required
                      >
                        <option value="">Select Grade</option>
                        <option value="A+">A+</option>
                        <option value="A">A</option>
                        <option value="B+">B+</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                        <option value="F">F</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Issue Date</label>
                      <input
                        type="date"
                        value={issueDate}
                        onChange={(e) => setIssueDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    className="primary-btn large-btn"
                    disabled={loading || isIssuing}
                  >
                    {isIssuing ? (
                      <>
                        <div className="spinner"></div>
                        Issuing Certificate...
                      </>
                    ) : (
                      '🎓 Issue Certificate'
                    )}
                  </button>
                </form>
              </div>
            </section>

            {/* Verify Certificate Section */}
            <section className="dashboard-section">
              <div className="section-card">
                <div className="section-header">
                  <h2>🔍 Verify Certificate</h2>
                  <div className="section-badge">Public</div>
                </div>
                <form onSubmit={verifyCertificate} className="verify-form">
                  <div className="form-group">
                    <label>Certificate ID</label>
                    <input
                      type="number"
                      value={certificateId}
                      onChange={(e) => setCertificateId(e.target.value)}
                      placeholder="Enter certificate ID to verify"
                      min="1"
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="secondary-btn large-btn"
                    disabled={loading}
                  >
                    {loading && !isIssuing ? (
                      <>
                        <div className="spinner"></div>
                        Verifying...
                      </>
                    ) : (
                      '🔎 Verify Certificate'
                    )}
                  </button>
                </form>

                {/* Verification Result */}
                {verificationResult && verificationResult.isValid && (
                  <div className="verification-result success">
                    <div className="result-header">
                      <h3>✅ Certificate Verified</h3>
                      <span className="badge success-badge">VALID</span>
                    </div>
                    <div className="certificate-details">
                      <div className="detail-row">
                        <span className="detail-label">Student Name:</span>
                        <span className="detail-value">{verificationResult.studentName}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Course:</span>
                        <span className="detail-value">{verificationResult.course}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Grade:</span>
                        <span className="detail-value">{verificationResult.grade}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Issue Date:</span>
                        <span className="detail-value">{verificationResult.issueDate}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Issued By:</span>
                        <span className="detail-value address">
                          {verificationResult.issuer.slice(0, 6)}...{verificationResult.issuer.slice(-4)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>© 2024 Blockchain Certificate Authentication System | Secure • Transparent • Immutable</p>
      </footer>
    </div>
  );
}

export default App;