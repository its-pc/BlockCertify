import Web3 from 'web3';
import CertificateAuth from './abis/CertificateAuth.json';

// UPDATE THIS with your actual contract address after deployment
const CONTRACT_ADDRESS = "0x015c62cb6AA878CF4296e59e1bADF7Ff03f379c9";

let web3;
let contract;
let account;

export const initWeb3 = async () => {
  if (window.ethereum) {
    web3 = new Web3(window.ethereum);
    try {
      // Request account access
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const accounts = await web3.eth.getAccounts();
      account = accounts[0];
      
      console.log('Connected account:', account);
      
      // Check network
      const chainId = await web3.eth.getChainId();
      console.log('Network chainId:', chainId);
      
      if (chainId !== 1337) {
        throw new Error(`Please switch to Ganache network (Chain ID: 1337). Current: ${chainId}`);
      }
      
      if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === "YOUR_CONTRACT_ADDRESS_HERE") {
        throw new Error('Please update CONTRACT_ADDRESS in web3.js with your deployed contract address');
      }
      
      contract = new web3.eth.Contract(CertificateAuth.abi, CONTRACT_ADDRESS);
      
      console.log('Contract initialized at:', CONTRACT_ADDRESS);
      return { web3, contract, account };
      
    } catch (error) {
      console.error('Error initializing Web3:', error);
      throw error;
    }
  } else {
    throw new Error('Please install MetaMask!');
  }
};

export const getWeb3 = () => web3;
export const getContract = () => contract;
export const getAccount = () => account;