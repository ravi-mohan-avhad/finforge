import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import Layout from '../components/Layout';
import { Upload as UploadIcon, FileText, X } from 'lucide-react';

function Upload() {
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState({
    name: '',
    borrower: '',
    region: ''
  });
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (!allowedTypes.includes(selectedFile.type)) {
      alert('Please upload a PDF or Word document');
      return;
    }
    
    if (selectedFile.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }
    
    setFile(selectedFile);
    if (!metadata.name) {
      setMetadata(prev => ({
        ...prev,
        name: selectedFile.name.replace(/\.[^/.]+$/, '')
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      alert('Please select a file');
      return;
    }
    
    if (!metadata.name) {
      alert('Please enter a deal name');
      return;
    }

    setUploading(true);
    try {
      const uploadResult = await api.uploadDocument(file, metadata, user.id);
      
      if (uploadResult.success) {
        // Navigate to processing screen
        navigate(`/processing/${uploadResult.documentId}`);
      } else {
        alert('Upload failed: ' + uploadResult.error);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Layout title="Upload Document">
      <div style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px', color: '#f1f5f9' }}>
            Upload Document
          </h2>
          <p style={{ color: '#cbd5e1' }}>Upload a loan agreement to extract structured data</p>
        </motion.div>

        <form onSubmit={handleSubmit}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card"
            style={{ marginBottom: '24px' }}
          >
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              style={{
                border: `3px dashed ${dragActive ? '#60a5fa' : 'rgba(148, 163, 184, 0.3)'}`,
                borderRadius: '12px',
                padding: '60px 20px',
                textAlign: 'center',
                background: dragActive ? 'rgba(59, 130, 246, 0.1)' : 'rgba(30, 41, 59, 0.3)',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
              onClick={() => document.getElementById('fileInput').click()}
            >
              {file ? (
                <div>
                  <FileText size={64} color="#60a5fa" style={{ marginBottom: '16px' }} />
                  <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: '#f1f5f9' }}>
                    {file.name}
                  </p>
                  <p style={{ color: '#94a3b8', marginBottom: '16px' }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    className="btn-glass"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                  >
                    <X size={18} />
                    <span>Remove</span>
                  </motion.button>
                </div>
              ) : (
                <div>
                  <UploadIcon size={64} color="#60a5fa" style={{ marginBottom: '16px' }} />
                  <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: '#f1f5f9' }}>
                    Drop your file here or click to browse
                  </p>
                  <p style={{ color: '#94a3b8' }}>
                    Supported formats: PDF, DOC, DOCX (Max 10MB)
                  </p>
                </div>
              )}
              
              <input
                id="fileInput"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileInput}
                style={{ display: 'none' }}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card"
            style={{ marginBottom: '24px' }}
          >
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px', color: '#f1f5f9' }}>
              Document Metadata
            </h3>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#e2e8f0' }}>
                Deal Name *
              </label>
              <input
                type="text"
                value={metadata.name}
                onChange={(e) => setMetadata({ ...metadata, name: e.target.value })}
                placeholder="e.g., Acme Corp Senior Credit Facility"
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid rgba(148, 163, 184, 0.3)',
                  borderRadius: '8px',
                  fontSize: '16px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  color: '#f1f5f9'
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#e2e8f0' }}>
                Borrower
              </label>
              <input
                type="text"
                value={metadata.borrower}
                onChange={(e) => setMetadata({ ...metadata, borrower: e.target.value })}
                placeholder="e.g., Acme Corporation Ltd"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid rgba(148, 163, 184, 0.3)',
                  borderRadius: '8px',
                  fontSize: '16px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  color: '#f1f5f9'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#e2e8f0' }}>
                Region
              </label>
              <select
                value={metadata.region}
                onChange={(e) => setMetadata({ ...metadata, region: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid rgba(148, 163, 184, 0.3)',
                  borderRadius: '8px',
                  fontSize: '16px',
                  cursor: 'pointer',
                  background: 'rgba(30, 41, 59, 0.5)',
                  color: '#f1f5f9'
                }}
              >
                <option value="">Select region</option>
                <option value="North America">North America</option>
                <option value="Europe">Europe</option>
                <option value="Asia Pacific">Asia Pacific</option>
                <option value="Latin America">Latin America</option>
                <option value="Middle East">Middle East</option>
              </select>
            </div>
          </motion.div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              className="btn-glass"
              style={{ padding: '12px 24px' }}
              onClick={() => navigate('/')}
              disabled={uploading}
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="btn-gradient"
              disabled={uploading || !file}
              style={{ minWidth: '200px', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
            >
              {uploading ? (
                <>
                  <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <UploadIcon size={20} />
                  <span>Process Document</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

export default Upload;
