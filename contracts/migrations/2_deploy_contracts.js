const CertificateAuth = artifacts.require("CertificateAuth");

module.exports = function (deployer) {
  deployer.deploy(CertificateAuth);
};