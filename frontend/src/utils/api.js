const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = {
  // Auth
  login: async (username, role) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, role })
      });
      return response.json();
    } catch (error) {
      // Fallback to mock mode if backend is unavailable
      console.warn('Backend unavailable, using mock authentication');
      return {
        success: true,
        user: {
          id: 1,
          username: username,
          role: role
        }
      };
    }
  },

  // Documents
  uploadDocument: async (file, metadata, userId) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', metadata.name);
      formData.append('borrower', metadata.borrower || '');
      formData.append('region', metadata.region || '');
      formData.append('userId', userId);

      const response = await fetch(`${API_URL}/documents/upload`, {
        method: 'POST',
        body: formData
      });
      return response.json();
    } catch (error) {
      // Fallback to mock upload
      console.warn('Backend unavailable, simulating document upload');
      return {
        success: true,
        document: {
          id: Math.floor(Math.random() * 1000) + 3,
          name: metadata.name || file.name,
          status: 'uploaded',
          borrower: metadata.borrower || 'Unknown',
          region: metadata.region || 'Unknown',
          uploadDate: new Date().toISOString()
        }
      };
    }
  },

  processDocument: async (documentId, userId) => {
    const response = await fetch(`${API_URL}/documents/${documentId}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    return response.json();
  },

  getDocuments: async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters);
      const response = await fetch(`${API_URL}/documents?${params}`);
      return response.json();
    } catch (error) {
      // Fallback to mock data
      console.warn('Backend unavailable, using mock documents');
      return {
        success: true,
        documents: [
          {
            id: 1,
            name: 'Sample Loan Agreement.pdf',
            status: 'approved',
            borrower: 'TechCorp Industries',
            region: 'North America',
            uploadDate: new Date().toISOString(),
            processedDate: new Date().toISOString(),
            confidence: 92
          },
          {
            id: 2,
            name: 'Credit Facility Agreement.pdf',
            status: 'review',
            borrower: 'Global Manufacturing Ltd',
            region: 'Europe',
            uploadDate: new Date(Date.now() - 86400000).toISOString(),
            confidence: 87
          }
        ]
      };
    }
  },

  getDocument: async (documentId) => {
    const response = await fetch(`${API_URL}/documents/${documentId}`);
    return response.json();
  },

  updateLoanData: async (documentId, loanData, userId) => {
    const response = await fetch(`${API_URL}/documents/${documentId}/data`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loanData, userId })
    });
    return response.json();
  },

  approveDocument: async (documentId, userId) => {
    const response = await fetch(`${API_URL}/documents/${documentId}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    return response.json();
  },

  reprocessDocument: async (documentId, userId) => {
    const response = await fetch(`${API_URL}/documents/${documentId}/reprocess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    return response.json();
  },

  exportJSON: (documentId) => {
    window.open(`${API_URL}/documents/${documentId}/export/json`, '_blank');
  },

  // Dashboard
  getDashboardStats: async () => {
    try {
      const response = await fetch(`${API_URL}/dashboard/stats`);
      return response.json();
    } catch (error) {
      // Fallback to mock stats
      console.warn('Backend unavailable, using mock stats');
      return {
        success: true,
        stats: {
          total: 2,
          inReview: 1,
          approved: 1,
          rejected: 0
        }
      };
    }
  },

  // Demo
  getSampleLoan: async () => {
    const response = await fetch(`${API_URL}/demo/sample-loan`);
    return response.json();
  },

  // Intelligence
  getIntelligence: async (documentId) => {
    try {
      const response = await fetch(`${API_URL}/documents/${documentId}/intelligence`);
      return response.json();
    } catch (error) {
      console.error('Intelligence fetch error:', error);
      throw error;
    }
  },

  getNegotiationSuggestions: async (documentId, clauseText, clauseType, clauseContext = {}) => {
    try {
      const response = await fetch(`${API_URL}/documents/${documentId}/negotiate-clause`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clauseText, clauseType, clauseContext })
      });
      return response.json();
    } catch (error) {
      console.error('Negotiation suggestions error:', error);
      throw error;
    }
  },

  analyzeChangeImpact: async (documentId, clauseId, currentText, newText) => {
    try {
      const response = await fetch(`${API_URL}/documents/${documentId}/impact-analysis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clauseId, currentText, newText })
      });
      return response.json();
    } catch (error) {
      console.error('Impact analysis error:', error);
      throw error;
    }
  },

  explainClause: async (documentId, clauseText, clauseType) => {
    try {
      const response = await fetch(`${API_URL}/documents/${documentId}/explain-clause`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clauseText, clauseType })
      });
      return response.json();
    } catch (error) {
      console.error('Explain clause error:', error);
      throw error;
    }
  }
};
