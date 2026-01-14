import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Layout from '../components/Layout';
import NegotiationDrawer from '../components/NegotiationDrawer';
import { FileText, Eye, Clock, DollarSign, Users, AlertTriangle, TrendingUp, X, Save, CheckCircle, Edit, Send } from 'lucide-react';

const Review = () => {
  const [activeTab, setActiveTab] = useState('deal');
  const [selectedClause, setSelectedClause] = useState(null);
  const [showNegotiationDrawer, setShowNegotiationDrawer] = useState(false);
  const [showImpactAnalysis, setShowImpactAnalysis] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleClauseClick = (clause) => {
    setSelectedClause(clause);
    setShowNegotiationDrawer(true);
  };

  const handleSaveDraft = async () => {
    setIsProcessing(true);
    // Simulate API call
    setTimeout(() => {
      setIsProcessing(false);
      alert('Draft saved successfully!');
    }, 1000);
  };

  const handleRequestChanges = () => {
    alert('Change request initiated. The document will be returned to the originator.');
  };

  const handleApproveDocument = async () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      alert('Document approved successfully!');
    }, 1500);
  };

  const handleFinalize = async () => {
    if (confirm('Are you sure you want to finalize and send this document? This action cannot be undone.')) {
      setIsProcessing(true);
      setTimeout(() => {
        setIsProcessing(false);
        alert('Document finalized and sent to all parties!');
      }, 2000);
    }
  };

  const clauses = [
    { id: 1, name: 'Interest Rate', section: '4.1', impact: 'Critical', category: 'pricing' },
    { id: 2, name: 'Covenant Ratios', section: '7.2', impact: 'High', category: 'covenants' },
    { id: 3, name: 'Guarantor Requirements', section: '12.3', impact: 'Medium', category: 'parties' },
    { id: 4, name: 'Reporting Frequency', section: '9.1', impact: 'Low', category: 'reporting' },
  ];

  return (
    <>
      <Layout title="Review Document">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-slate-100 mb-2">Document Review</h1>
          <p className="text-slate-400">Review and negotiate key terms</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-slate-800/30 backdrop-blur-sm rounded-lg p-1">
          {[
            { id: 'deal', label: 'Deal Overview', icon: FileText },
            { id: 'pricing', label: 'Pricing', icon: DollarSign },
            { id: 'parties', label: 'Parties', icon: Users },
            { id: 'covenants', label: 'Covenants', icon: AlertTriangle },
            { id: 'reporting', label: 'Reporting', icon: Clock }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id 
                  ? 'bg-blue-500/20 text-blue-300 shadow-lg' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-12 gap-6">
          {/* Document Preview */}
          <div className="col-span-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card h-96 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-100">Document Preview</h3>
                <button className="btn-glass text-sm">
                  <Eye className="h-4 w-4 mr-2" />
                  Full View
                </button>
              </div>
              <div className="prose prose-invert max-w-none">
                <p className="text-slate-300 leading-relaxed">
                  This Credit Agreement (the "Agreement") is entered into as of [Date] 
                  between [Borrower Name], a [State] corporation (the "Borrower"), and 
                  [Lender Name], a national banking association (the "Lender").
                </p>
                <p className="text-slate-300 leading-relaxed mt-4">
                  The Lender agrees to make available to the Borrower a revolving credit 
                  facility in the aggregate principal amount not to exceed $50,000,000 
                  (the "Facility").
                </p>
              </div>
            </motion.div>
          </div>

          {/* Clause List */}
          <div className="col-span-4">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-semibold text-slate-100 mb-4">Key Clauses</h3>
              <div className="space-y-3">
                {clauses
                  .filter(clause => activeTab === 'deal' || clause.category === activeTab)
                  .map(clause => (
                    <div
                      key={clause.id}
                      onClick={() => handleClauseClick(clause)}
                      className="p-3 bg-slate-700/30 rounded-lg border border-slate-600/20 cursor-pointer hover:bg-slate-600/40 transition-colors"
                    >
                      <div className="font-medium text-slate-100 mb-1">{clause.name}</div>
                      <div className="text-xs text-slate-400">Section {clause.section} • {clause.impact} Impact</div>
                    </div>
                  ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          {activeTab === 'deal' && (
            <div className="grid grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-slate-100 mb-4">Deal Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Facility Amount</span>
                    <span className="text-slate-100 font-medium">$50,000,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Term</span>
                    <span className="text-slate-100 font-medium">5 years</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Interest Rate</span>
                    <span className="text-slate-100 font-medium">SOFR + 275 bps</span>
                  </div>
                </div>
              </div>
              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-slate-100 mb-4">Key Metrics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">All-in Rate</span>
                    <span className="text-slate-100 font-medium">8.25%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Upfront Fee</span>
                    <span className="text-slate-100 font-medium">1.50%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Commitment Fee</span>
                    <span className="text-slate-100 font-medium">0.25%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-slate-100 mb-4">Pricing Structure</h3>
              <div className="space-y-4">
                <div className="bg-slate-700/30 rounded-lg p-4">
                  <h4 className="font-medium text-slate-200 mb-2">Base Rate Options</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400">SOFR</span>
                      <div className="text-slate-100 font-medium">+ 275 bps</div>
                    </div>
                    <div>
                      <span className="text-slate-400">Prime</span>
                      <div className="text-slate-100 font-medium">+ 100 bps</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Document Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 flex flex-wrap gap-4 justify-end"
        >
          <button 
            onClick={handleSaveDraft}
            disabled={isProcessing}
            className="btn-glass text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </button>
          
          <button 
            onClick={handleRequestChanges}
            disabled={isProcessing}
            className="btn-outline text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Edit className="h-4 w-4 mr-2" />
            Request Changes
          </button>
          
          <button 
            onClick={handleApproveDocument}
            disabled={isProcessing}
            className="btn-gradient text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            {isProcessing ? 'Approving...' : 'Approve Document'}
          </button>
          
          <button 
            onClick={handleFinalize}
            disabled={isProcessing}
            className="btn-gradient text-sm bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="h-4 w-4 mr-2" />
            {isProcessing ? 'Finalizing...' : 'Finalize & Send'}
          </button>
        </motion.div>
      </Layout>
      
      {showNegotiationDrawer && (
        <NegotiationDrawer
          isOpen={showNegotiationDrawer}
          onClose={() => setShowNegotiationDrawer(false)}
          clause={selectedClause}
        />
      )}

      {showImpactAnalysis && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          className="fixed right-0 top-0 h-full w-96 bg-slate-900/95 backdrop-blur-lg border-l border-slate-600/30 p-6 z-50"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <TrendingUp className="h-5 w-5 text-blue-400" />
              <h3 className="text-lg font-semibold text-slate-100">Impact Analysis</h3>
            </div>
            <button
              onClick={() => setShowImpactAnalysis(false)}
              className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              <X className="h-4 w-4 text-slate-400" />
            </button>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-4">
              <div className="flex items-center space-x-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <h4 className="font-medium text-slate-200">Risk Assessment</h4>
              </div>
              <div className="text-sm text-slate-400">
                This clause modification could increase financial liability by 15-20%
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default Review;