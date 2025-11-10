// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract CertificateAuth {
    struct Certificate {
        uint256 id;
        string studentName;
        string course;
        string grade;
        string issueDate;
        address issuer;
        bool exists;
    }
    
    mapping(uint256 => Certificate) public certificates;
    uint256 public certificateCount;
    address public admin;
    
    event CertificateIssued(uint256 indexed id, string studentName, string course);
    event CertificateVerified(uint256 indexed id, bool isValid);
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        certificateCount = 0;
    }
    
    function issueCertificate(
        string memory _studentName,
        string memory _course, 
        string memory _grade,
        string memory _issueDate
    ) public onlyAdmin returns (uint256) {
        certificateCount++;
        certificates[certificateCount] = Certificate(
            certificateCount,
            _studentName,
            _course,
            _grade,
            _issueDate,
            msg.sender,
            true
        );
        emit CertificateIssued(certificateCount, _studentName, _course);
        return certificateCount;
    }
    
    function verifyCertificate(uint256 _id) public view returns (
        string memory studentName,
        string memory course,
        string memory grade,
        string memory issueDate,
        address issuer,
        bool exists
    ) {
        require(_id > 0 && _id <= certificateCount, "Certificate ID does not exist");
        Certificate memory cert = certificates[_id];
        return (
            cert.studentName,
            cert.course,
            cert.grade,
            cert.issueDate,
            cert.issuer,
            cert.exists
        );
    }
    
    function getCertificateCount() public view returns (uint256) {
        return certificateCount;
    }
}