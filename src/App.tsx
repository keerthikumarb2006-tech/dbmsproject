/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Stethoscope, 
  Search, 
  Database, 
  Activity, 
  ShieldAlert, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  Star, 
  Layers, 
  FileCode, 
  ArrowRight, 
  ChevronRight, 
  Info, 
  HelpCircle, 
  Hospital as HospitalIcon, 
  HeartHandshake, 
  Compass, 
  RefreshCw,
  Sparkles,
  Award,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Import our 5NF data model & helper types
import {
  hospitals,
  treatments,
  insuranceProviders,
  hospitalTreatments,
  insuranceTreatments,
  hospitalInsurance,
  databaseSchemaExplanation
} from './data';
import { SearchResult, Hospital, Treatment, InsuranceProvider } from './types';

export default function App() {
  // State for search selections
  const [selectedTreatmentId, setSelectedTreatmentId] = useState<string>('');
  const [selectedInsuranceId, setSelectedInsuranceId] = useState<string>('');
  
  // UI States
  const [activeTab, setActiveTab] = useState<'search' | 'schema'>('search');
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [queryLogs, setQueryLogs] = useState<string[]>([]);
  const [activeSchemaTable, setActiveSchemaTable] = useState<string>('hospitals');
  const [selectedResultCardId, setSelectedResultCardId] = useState<string | null>(null);

  // Suggested pre-sets for quick exploration
  const queryPresets = [
    {
      treatmentId: 'TREAT_001', // MRI
      insuranceId: 'INS_001',  // Apex (Perfect Match)
      label: '⚡ Fast Match: MRI + Apex Lifecare'
    },
    {
      treatmentId: 'TREAT_003', // Appendix Removal
      insuranceId: 'INS_002',  // United (High complexity, needs lookups)
      label: '🔬 Surgical: Appendectomy + United HealthCare'
    },
    {
      treatmentId: 'TREAT_005', // Cardiac Angioplasty
      insuranceId: 'INS_003',  // Blue Cross (Maximum coverage verified)
      label: '❤️ Critical Care: Angioplasty + Blue Cross Shield'
    }
  ];

  const applyPreset = (tId: string, iId: string) => {
    setSelectedTreatmentId(tId);
    setSelectedInsuranceId(iId);
    runJoinAlgorithm(tId, iId);
  };

  // The 5NF Join Relational Algorithm
  const runJoinAlgorithm = (treatmentId: string, insuranceId: string) => {
    if (!treatmentId || !insuranceId) {
      return;
    }

    const tSelection = treatments.find(t => t.id === treatmentId);
    const iSelection = insuranceProviders.find(i => i.id === insuranceId);

    if (!tSelection || !iSelection) return;

    const logs: string[] = [];
    logs.push(`🚀 INITIALIZING 5NF RELATIONAL QUERY...`);
    logs.push(`🔍 Parameters: Treatment_ID = [${treatmentId}] (${tSelection.name}), Provider_ID = [${insuranceId}] (${iSelection.name})`);
    logs.push(`----------------------------------------`);

    // STEP 1: Query hospitalTreatments for the selected Treatment ID (Filter H_T)
    logs.push(`📂 STEP 1: Scan "hospitalTreatments" lookup index...`);
    const hTFiltered = hospitalTreatments.filter(ht => ht.treatmentId === treatmentId);
    const hTCandidateIds = hTFiltered.map(ht => ht.hospitalId);
    logs.push(`   ↳ SQL: SELECT hospital_id FROM hospitalTreatments WHERE treatment_id = '${treatmentId}'`);
    logs.push(`   ↳ Result: Matched ${hTFiltered.length} hospitals providing this procedure: [${hTCandidateIds.join(', ')}]`);
    logs.push(` `);

    // STEP 2: Query hospitalInsurance for the selected Provider ID (Filter H_I)
    logs.push(`📂 STEP 2: Scan "hospitalInsurance" contract index...`);
    const hIFiltered = hospitalInsurance.filter(hi => hi.providerId === insuranceId);
    const hICandidateIds = hIFiltered.map(hi => hi.hospitalId);
    logs.push(`   ↳ SQL: SELECT hospital_id FROM hospitalInsurance WHERE provider_id = '${insuranceId}'`);
    logs.push(`   ↳ Result: Matched ${hIFiltered.length} hospitals accepting this insurance: [${hICandidateIds.join(', ')}]`);
    logs.push(` `);

    // STEP 3: Find intersection of Hospital IDs that are in BOTH (JOIN operation)
    logs.push(`🔗 STEP 3: Perform mathematically rigorous list intersection (H_T ∩ H_I)...`);
    logs.push(`   ↳ Rule: Hospital must exist in BOTH sets in accordance with 5NF Join Dependency * (H_T, T_I, H_I)`);
    const intersectHospitalIds = hTCandidateIds.filter(id => hICandidateIds.includes(id));
    logs.push(`   ↳ Intersection result: ${intersectHospitalIds.length} hospital(s) found: [${intersectHospitalIds.join(', ')}]`);
    logs.push(` `);

    // STEP 4: Look up insuranceTreatments (T_I) to check if the specific medical plan covers this treatment category
    logs.push(`📂 STEP 4: Query "insuranceTreatments" to retrieve plan policy rules...`);
    const planCoverage = insuranceTreatments.find(it => it.providerId === insuranceId && it.treatmentId === treatmentId);
    const isTreatmentOfficiallyCovered = !!planCoverage;
    
    if (isTreatmentOfficiallyCovered) {
      logs.push(`   ↳ SQL: SELECT coverage_percentage, needs_pre_auth FROM insuranceTreatments WHERE provider_id = '${insuranceId}' AND treatment_id = '${treatmentId}'`);
      logs.push(`   ↳ Verification: ✔️ PLAN COVERAGE VALIDATED (Rate: ${(planCoverage.coveragePercentage * 100)}%, Pre-Auth Req: ${planCoverage.needsPreAuth})`);
    } else {
      logs.push(`   ↳ SQL: SELECT * FROM insuranceTreatments WHERE provider_id = '${insuranceId}' AND treatment_id = '${treatmentId}'`);
      logs.push(`   ↳ Verification: ⚠️ NO OFFICIAL DIORAMA ENTRY FOUND. Treat as 100% self-pay base coverage within the hospital's network tier!`);
    }
    logs.push(` `);

    // STEP 5: Materialize objects, calculate out-of-pocket pricing breakdowns
    logs.push(`🧮 STEP 5: Materializing joined records & computing cost factor modifiers...`);
    
    const results: SearchResult[] = [];

    // For each hospital in the intersection, construct the finalized result
    intersectHospitalIds.forEach(hId => {
      const hospitalObj = hospitals.find(h => h.id === hId)!;
      const hTreatMatch = hTFiltered.find(ht => ht.hospitalId === hId)!;
      const hInsMatch = hIFiltered.find(hi => hi.hospitalId === hId)!;

      // Base Cost * Hospital-specific modifier
      const rawCost = tSelection.baseCost * hTreatMatch.priceModifier;
      const calculatedHospitalCost = Math.round(rawCost);
      
      let finalCopay = calculatedHospitalCost;
      let finalCoveredAmount = 0;

      // Apply insurance pricing formula
      if (isTreatmentOfficiallyCovered && planCoverage) {
        finalCoveredAmount = Math.round(calculatedHospitalCost * planCoverage.coveragePercentage);
        finalCopay = Math.max(0, calculatedHospitalCost - finalCoveredAmount);
      }

      logs.push(`   • Matched [${hospitalObj.name}]`);
      logs.push(`     List Cost: ₹${tSelection.baseCost} * Mod [${hTreatMatch.priceModifier}x] = ₹${calculatedHospitalCost}`);
      logs.push(`     Patient Copay: ₹${finalCopay}, Plan Paid: ₹${finalCoveredAmount}`);

      results.push({
        hospital: hospitalObj,
        treatment: tSelection,
        insurance: iSelection,
        hospitalTreatment: hTreatMatch,
        hospitalInsurance: hInsMatch,
        insuranceTreatment: planCoverage,
        finalCost: calculatedHospitalCost,
        copayAmount: finalCopay,
        coveredAmount: finalCoveredAmount,
        hasTreatmentCoverage: isTreatmentOfficiallyCovered,
        isPerfectMatch: true
      });
    });

    logs.push(`----------------------------------------`);
    logs.push(`📊 PROcess COMPLETE: Rendered ${results.length} fully verified candidate nodes.`);

    setSearchResults(results);
    setQueryLogs(logs);
    setHasSearched(true);
    
    // Auto collapse card view selector or reset it
    if (results.length > 0) {
      setSelectedResultCardId(results[0].hospital.id);
    } else {
      setSelectedResultCardId(null);
    }
  };

  const resetFilters = () => {
    setSelectedTreatmentId('');
    setSelectedInsuranceId('');
    setHasSearched(false);
    setSearchResults([]);
    setQueryLogs([]);
    setSelectedResultCardId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Premium Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md shadow-blue-100">
                <Stethoscope className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold font-display text-slate-900 tracking-tight flex items-center gap-1.5">
                  CareJoin <span className="text-xs bg-blue-50 text-blue-700 font-mono py-0.5 px-2 rounded-full border border-blue-200">5NF Engine</span>
                </h1>
                <p className="text-xs text-slate-500 font-medium hidden sm:block">Hospital Resource & Insurance Coverage Aggregator</p>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl">
              <button
                id="tab-search"
                onClick={() => setActiveTab('search')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'search' 
                    ? 'bg-white text-blue-700 shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Search className="h-3.5 w-3.5" />
                Aggregator Portal
              </button>
              <button
                id="tab-schema"
                onClick={() => setActiveTab('schema')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'schema' 
                    ? 'bg-white text-blue-700 shadow-xs' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                5NF Relational Schema
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* Decorative Badge explaining standard system configuration rules */}
        <div className="mb-6 bg-blue-50/75 border border-blue-100 rounded-xl px-4 py-3 text-slate-700 text-xs flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
            <span>
              <strong>Database Compliance:</strong> This client engine mathematically demonstrates join resolutions on <strong>5th Normal Form (5NF)</strong> binary intersection relations.
            </span>
          </div>
          <span className="font-mono text-slate-500 text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200">
            * (hospitalTreatments, insuranceTreatments, hospitalInsurance)
          </span>
        </div>

        {activeTab === 'search' ? (
          /* TAB 1: SEARCH & JOINS AGGREGATOR */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-start">
            
            {/* Left Hand: Controller Panel */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Search Control Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-slate-500" />
                    Query Filters
                  </h3>
                  {hasSearched && (
                    <button 
                      onClick={resetFilters}
                      className="text-slate-500 hover:text-blue-600 font-mono text-[11px] flex items-center gap-1 transition-colors"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Reset Fields
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {/* Select Treatment Dropdown */}
                  <div>
                    <label htmlFor="treatment-select" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      1. Medical Procedure / Treatment
                    </label>
                    <div className="relative">
                      <select
                        id="treatment-select"
                        value={selectedTreatmentId}
                        onChange={(e) => setSelectedTreatmentId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl py-3 pl-3 pr-10 focus:outline-none focus:border-blue-500 focus:bg-white transition-all appearance-none cursor-pointer"
                      >
                        <option value="">-- Click to Select Specialty Treatment --</option>
                        {treatments.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} (Base Cost: ₹{t.baseCost.toLocaleString()})
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <Activity className="h-4 w-4" />
                      </div>
                    </div>
                  </div>

                  {/* Select Insurance Provider Dropdown */}
                  <div>
                    <label htmlFor="insurance-select" className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                      2. Insurance Provider Plan
                    </label>
                    <div className="relative">
                      <select
                        id="insurance-select"
                        value={selectedInsuranceId}
                        onChange={(e) => setSelectedInsuranceId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl py-3 pl-3 pr-10 focus:outline-none focus:border-blue-500 focus:bg-white transition-all appearance-none cursor-pointer"
                      >
                        <option value="">-- Click to Select Health Plan --</option>
                        {insuranceProviders.map((ins) => (
                          <option key={ins.id} value={ins.id}>
                            {ins.name}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                        <Award className="h-4 w-4" />
                      </div>
                    </div>
                  </div>

                  {/* Find Button */}
                  <button
                    id="search-button"
                    onClick={() => runJoinAlgorithm(selectedTreatmentId, selectedInsuranceId)}
                    disabled={!selectedTreatmentId || !selectedInsuranceId}
                    className={`w-full py-3.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 ${
                      selectedTreatmentId && selectedInsuranceId
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-100 hover:shadow-lg cursor-pointer'
                        : 'bg-slate-100 text-slate-400 border border-slate-200/50 shadow-none cursor-not-allowed'
                    }`}
                  >
                    <Search className="h-4 w-4" />
                    Find Available Hospitals & Coverage
                  </button>
                </div>

                {/* Explore Suggetion Presets */}
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <span className="block text-xs font-semibold text-slate-500 mb-2.5">
                    Or run immediate relational pre-sets:
                  </span>
                  <div className="flex flex-col gap-2">
                    {queryPresets.map((preset, index) => (
                      <button
                        key={index}
                        onClick={() => applyPreset(preset.treatmentId, preset.insuranceId)}
                        className={`text-left text-xs bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-200 text-slate-700 hover:text-blue-900 p-2.5 rounded-lg font-medium transition-all flex items-center justify-between group cursor-pointer ${
                          selectedTreatmentId === preset.treatmentId && selectedInsuranceId === preset.insuranceId
                            ? 'bg-blue-50/70 border-blue-300 text-blue-900 font-semibold'
                            : ''
                        }`}
                      >
                        <span>{preset.label}</span>
                        <ChevronRight className="h-3 w-3 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step-by-Step Relational SQL Logs (The Join Console) */}
              <div className="bg-slate-900 text-slate-200 rounded-2xl p-5 shadow-lg border border-slate-800 flex flex-col font-mono text-[11px] leading-relaxed relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-2xl rounded-full"></div>
                <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                    <span className="text-indigo-400 font-bold">5NF-JOIN-SIMULATOR.log</span>
                  </div>
                  <span className="text-slate-500 text-[10px]">CPLX: O(H_T + H_I)</span>
                </div>

                {hasSearched && queryLogs.length > 0 ? (
                  <div className="max-h-80 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-slate-800 pr-1">
                    {queryLogs.map((log, index) => {
                      let color = 'text-slate-300';
                      if (log.includes('STEP')) {
                        color = 'text-amber-400 font-semibold mt-2 block';
                      } else if (log.includes('SQL:')) {
                        color = 'text-cyan-400';
                      } else if (log.includes('FAILED') || log.includes('⚠️')) {
                        color = 'text-red-400';
                      } else if (log.includes('✔️') || log.includes('SUCCESS') || log.includes('COMPLETE')) {
                        color = 'text-emerald-400 font-bold';
                      } else if (log.includes('Parameters:') || log.includes('INITIALIZING')) {
                        color = 'text-indigo-300 font-medium';
                      } else if (log.startsWith('   •') || log.startsWith('     List')) {
                        color = 'text-teal-300';
                      }
                      
                      return (
                        <div key={index} className={`${color} whitespace-pre-wrap`}>
                          {log}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-slate-500 italic py-8 text-center flex flex-col items-center justify-center gap-2">
                    <FileCode className="h-8 w-8 text-slate-600" />
                    <span>No queries compiled. Configure procedure above then run simulation.</span>
                  </div>
                )}
              </div>

            </div>

            {/* Right Hand: Search Results Representation */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                {!hasSearched ? (
                  /* EMPTY / INITIAL STATE STATE CARD DESIGN */
                  <motion.div
                    key="initial-state"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-xs flex flex-col items-center justify-center min-h-[420px]"
                  >
                    <div className="h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-5 border border-blue-100/50">
                      <HeartHandshake className="h-8 w-8" />
                    </div>
                    <h2 className="text-xl font-bold font-display text-slate-900 mb-2">Determine Your Coverage</h2>
                    <p className="text-slate-500 text-sm max-w-md mx-auto mb-6 leading-relaxed">
                      Select a medical procedure and your corresponding insurance plan to find hospitals that satisfy both resource constraints. Our 5NF solver queries the relational databases instantly.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg text-left">
                      <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                        <span className="text-blue-600 font-bold block text-sm mb-1">01. Choose Treatment</span>
                        <span className="text-xs text-slate-500">MRI, surgery, cardiology and more</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                        <span className="text-blue-600 font-bold block text-sm mb-1">02. Choose Plan</span>
                        <span className="text-xs text-slate-500">Match in-network contracts</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                        <span className="text-blue-600 font-bold block text-sm mb-1">03. Resolve 5NF SQL</span>
                        <span className="text-xs text-slate-500">Exact mathematical intersection</span>
                      </div>
                    </div>
                  </motion.div>
                ) : searchResults.length === 0 ? (
                  /* NO MATCHES FOUND STATE */
                  <motion.div
                    key="no-matches"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-xs flex flex-col items-center justify-center min-h-[420px]"
                  >
                    <div className="h-16 w-16 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 mb-5 border border-rose-100/50">
                      <ShieldAlert className="h-8 w-8" />
                    </div>
                    <h2 className="text-lg font-bold font-display text-slate-900 mb-2">No Matching Institutions Identified</h2>
                    <p className="text-slate-500 text-sm max-w-md mx-auto mb-6 leading-relaxed">
                      This represents a joint relational exclusion! The selected treatment is offered, but no hospitals offering this treatment currently accept the selected insurance provider.
                    </p>
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 text-left max-w-md text-[11px] text-rose-800 leading-normal flex items-start gap-2">
                      <Info className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>
                        <strong>Theoretical Reason:</strong> In 5th Normal Form, there is no direct ternary tuple. Thus, Hospital X may have Treatment T and accept Insurance I, but our records indicate standard coverage rules preclude a common overlap here. Select another plan.
                      </span>
                    </div>
                    <button
                      onClick={resetFilters}
                      className="mt-6 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  </motion.div>
                ) : (
                  /* MATCHES FOUND VIEW GRAPHIC */
                  <motion.div
                    key="matches-found"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col gap-5"
                  >
                    <div className="flex items-center justify-between pb-1">
                      <div>
                        <h2 className="text-md font-bold font-display text-slate-900 flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          {searchResults.length} Resolved Health Entities
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">Matched treatment & in-network insurance combinations</p>
                      </div>
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 py-1 px-2.5 rounded-full">
                        Mathematic Join Satisfied
                      </span>
                    </div>

                    {/* Results Cards Row Grid */}
                    <div className="grid grid-cols-1 gap-4">
                      {searchResults.map((result) => {
                        const isSelected = selectedResultCardId === result.hospital.id;
                        
                        return (
                          <div
                            key={result.hospital.id}
                            onClick={() => setSelectedResultCardId(result.hospital.id)}
                            className={`border rounded-2xl bg-white transition-all cursor-pointer overflow-hidden ${
                              isSelected 
                                ? 'border-blue-600 ring-2 ring-blue-50/70 shadow-md translate-y-[-2px]' 
                                : 'border-slate-200 hover:border-slate-300 shadow-xs'
                            }`}
                          >
                            <div className="p-5">
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="text-base font-bold text-slate-900 font-display">
                                      {result.hospital.name}
                                    </h3>
                                    <span className={`text-[10px] font-bold border rounded-full px-2 py-0.5 ${
                                      result.hospitalInsurance.networkTier === 'Preferred'
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                        : 'bg-blue-50 text-blue-700 border-blue-100'
                                    }`}>
                                      {result.hospitalInsurance.networkTier} Acceptance
                                    </span>
                                  </div>
                                  <span className="text-xs text-slate-500 flex items-center gap-1 mt-1 font-medium">
                                    <Compass className="h-3.5 w-3.5 text-slate-400" />
                                    {result.hospital.location}
                                  </span>
                                </div>

                                {/* Rating and trust score */}
                                <div className="flex items-center gap-1.5 self-start bg-slate-50 border border-slate-200/60 rounded-lg px-2 py-1">
                                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                                  <span className="text-xs font-bold text-slate-800">{result.hospital.rating}</span>
                                  <span className="text-slate-400 text-[10px]">({result.hospital.reviewCount} reviews)</span>
                                </div>
                              </div>

                              {/* Simple calculation block */}
                              <div className="grid grid-cols-3 gap-2 bg-slate-50/70 py-3 px-4 rounded-xl border border-slate-200/50 mb-3.5 text-center">
                                <div className="text-left border-r border-slate-200/60 pr-2">
                                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                                    List Cost
                                  </span>
                                  <div className="text-sm font-semibold text-slate-800 mt-1 line-through decoration-slate-400">
                                    ₹{result.finalCost.toLocaleString()}
                                  </div>
                                </div>
                                <div className="text-left pl-2 border-r border-slate-200/60">
                                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                                    Ins. Covers
                                  </span>
                                  <div className="text-sm font-semibold text-emerald-600 mt-1">
                                    {result.hasTreatmentCoverage 
                                      ? `-${Math.round((result.insuranceTreatment?.coveragePercentage || 0) * 100)}%` 
                                      : '0% (Self-Pay)'}
                                  </div>
                                </div>
                                <div className="text-left pl-2">
                                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-600 font-extrabold">
                                    Your Copay
                                  </span>
                                  <div className="text-md font-bold text-blue-600 mt-0.5">
                                    ₹{result.copayAmount.toLocaleString()}
                                  </div>
                                </div>
                              </div>

                              {/* Footer details of the card */}
                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                                  Estimated Wait: <strong>{result.hospitalTreatment.waitingDays} day(s)</strong>
                                </span>
                                
                                <span className={`flex items-center gap-1 ${isSelected ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>
                                  {isSelected ? 'Viewing Breakdown' : 'Click to View Out-Of-Pocket Breakdown'}
                                  <ChevronRight className={`h-3 w-3 transition-transform ${isSelected ? 'rotate-90 text-blue-600' : ''}`} />
                                </span>
                              </div>
                            </div>

                            {/* Collapsible copay details section */}
                            {isSelected && (
                              <div className="bg-slate-50/90 border-t border-slate-100 p-5 space-y-4">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-bold text-slate-700 tracking-wider uppercase">
                                    Relational Invoice & Benefit Summary
                                  </h4>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    Query Ref: {result.hospital.id}_{result.treatment.id}
                                  </span>
                                </div>

                                <div className="space-y-2 bg-white p-4 rounded-xl border border-slate-200/60 shadow-xs text-xs">
                                  <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Procedure Base Cost (National Average)</span>
                                    <span className="font-mono font-medium">₹{result.treatment.baseCost.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-500 flex items-center gap-1">
                                      Hospital Specific Price Adjustment
                                      <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-1 rounded">
                                        Mod: {result.hospitalTreatment.priceModifier}x
                                      </span>
                                    </span>
                                    <span className="font-mono font-medium text-slate-700">
                                      ₹{result.finalCost.toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-500">Insurance Plan Coverage Benefit</span>
                                    {result.hasTreatmentCoverage ? (
                                      <span className="font-mono text-emerald-600 font-semibold">
                                        -₹{result.coveredAmount.toLocaleString()} ({(result.insuranceTreatment?.coveragePercentage || 0) * 100}%)
                                      </span>
                                    ) : (
                                      <span className="text-slate-400 italic">Plan covers 0% for this code category</span>
                                    )}
                                  </div>

                                  <div className="flex justify-between pt-2 text-sm font-bold text-slate-900 border-t border-slate-100">
                                    <span>Total Patient Copay (Out of pocket)</span>
                                    <span className="text-blue-600 font-mono">₹{result.copayAmount.toLocaleString()}</span>
                                  </div>
                                </div>

                                {/* Service and pre-auth actions summary */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed text-slate-600 bg-white p-4 rounded-xl border border-slate-200/60">
                                  <div>
                                    <span className="font-bold block text-slate-700 mb-1">Pre-Authorization</span>
                                    {result.insuranceTreatment?.needsPreAuth ? (
                                      <div className="flex items-center gap-1 text-amber-700 font-medium bg-amber-50 rounded py-1 px-2 border border-amber-200/50 text-[11px]">
                                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                        <span>Prior authorization of {result.insurance.name} is REQUIRED.</span>
                                      </div>
                                    ) : (
                                      <div className="text-emerald-700 font-medium bg-emerald-50 rounded py-1 px-2 border border-emerald-200/50 text-[11px]">
                                        ❌ No specialized authorization required for this category.
                                      </div>
                                    )}
                                  </div>

                                  <div>
                                    <span className="font-bold block text-slate-700 mb-1">Contact Booking Details</span>
                                    <div className="text-slate-500 space-y-0.5 text-[11px]">
                                      <div>Hospital: <strong className="text-slate-700">{result.hospital.phone}</strong></div>
                                      <div>Plan Hotlines: <strong className="text-slate-700">{result.insurance.supportPhone}</strong></div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        ) : (
          /* TAB 2: 5NF SCHEMA EXPLAINER & RAW DATABASE */
          <motion.div
            key="schema-explanation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Explainer Sidebar */}
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
              
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <Database className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-base font-bold font-display text-slate-900">
                    What is 5th Normal Form?
                  </h3>
                </div>

                <div className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
                  <p>{databaseSchemaExplanation.theory}</p>
                  <p className="bg-amber-50 p-3 rounded-xl border border-amber-100 text-amber-900 text-xs font-medium">
                    🔍 <strong>The Dilemma:</strong> {databaseSchemaExplanation.scenario}
                  </p>
                  <p className="font-semibold text-slate-800">{databaseSchemaExplanation.decomposition}</p>
                  
                  <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-200/60 font-mono text-[10px]">
                    <div className="text-slate-700">{databaseSchemaExplanation.m1}</div>
                    <div className="text-slate-700">{databaseSchemaExplanation.m2}</div>
                    <div className="text-slate-700">{databaseSchemaExplanation.m3}</div>
                  </div>
                  
                  <p className="text-slate-500 italic">
                    {databaseSchemaExplanation.joinFormula}
                  </p>
                </div>
              </div>

              {/* Graphical Schema Relation Map */}
              <div className="bg-gradient-to-br from-indigo-900 to-slate-950 text-white border border-indigo-950 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-2xl rounded-full"></div>
                <div className="relative z-10">
                  <h4 className="text-xs font-bold tracking-wider uppercase text-indigo-200 mb-4 flex items-center gap-1.5">
                    <Layers className="h-4 w-4" />
                    Relation Join Dependency Map
                  </h4>

                  {/* Schema Connection Graphic SVG or pure HTML representations */}
                  <div className="space-y-4">
                    
                    {/* Top Layer: Base Entities */}
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                      <div className="bg-indigo-950 border border-indigo-700 p-2 rounded-lg text-indigo-200 shadow-xs">
                        Hospitals
                        <span className="block font-mono text-[8px] text-slate-400 font-normal mt-0.5">ID (PK)</span>
                      </div>
                      <div className="bg-indigo-950 border border-indigo-700 p-2 rounded-lg text-indigo-200 shadow-xs">
                        Treatments
                        <span className="block font-mono text-[8px] text-slate-400 font-normal mt-0.5">ID (PK)</span>
                      </div>
                      <div className="bg-indigo-950 border border-indigo-700 p-2 rounded-lg text-indigo-200 shadow-xs">
                        Insurances
                        <span className="block font-mono text-[8px] text-slate-400 font-normal mt-0.5">ID (PK)</span>
                      </div>
                    </div>

                    {/* Flow indicators */}
                    <div className="flex justify-around text-slate-400 h-6 items-center">
                      <span className="text-xs">↙ ↘</span>
                      <span className="text-xs">↙ ↘</span>
                      <span className="text-xs">↙ ↘</span>
                    </div>

                    {/* Middle Layer: Intersection Tables (No multi-valued redundancy) */}
                    <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-bold">
                      <div className="bg-blue-600 p-2 rounded-lg text-white shadow-xs">
                        hospitalTreatments
                        <span className="block font-mono text-[7px] text-blue-200 font-normal mt-0.5">Hospital_ID, Treatment_ID</span>
                      </div>
                      <div className="bg-blue-600 p-2 rounded-lg text-white shadow-xs">
                        insuranceTreatments
                        <span className="block font-mono text-[7px] text-blue-200 font-normal mt-0.5">Provider_ID, Treatment_ID</span>
                      </div>
                      <div className="bg-blue-600 p-2 rounded-lg text-white shadow-xs">
                        hospitalInsurance
                        <span className="block font-mono text-[7px] text-blue-200 font-normal mt-0.5">Hospital_ID, Provider_ID</span>
                      </div>
                    </div>

                    {/* Big final Join flow */}
                    <div className="flex flex-col items-center justify-center pt-2">
                      <div className="text-[10px] text-indigo-300 font-bold uppercase tracking-widest mb-1 animate-pulse">
                        Query Join Logic
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 py-1.5 px-3 rounded-lg w-full text-center">
                        Result = Hospital[hT.hospital_id == hI.hospital_id]
                      </div>
                    </div>

                  </div>
                </div>
              </div>

            </div>

            {/* Right Hand: SQL Table Explorer / pgAdmin UI Mockup */}
            <div className="col-span-12 lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="bg-slate-900 text-white px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-6 w-6 rounded bg-slate-800 flex items-center justify-center font-bold text-xs text-blue-400 font-mono">
                    SQL
                  </div>
                  <div>
                    <h4 className="text-sm font-bold font-mono">Local-Instance Schema Inspector</h4>
                    <span className="text-[10px] text-slate-400 block -mt-0.5">Database: carejoin_demodb_v5_5nf</span>
                  </div>
                </div>
                
                {/* Selector for tables */}
                <div className="flex flex-wrap bg-slate-800 p-1 rounded-lg border border-slate-700">
                  {['hospitals', 'treatments', 'insuranceProviders', 'hospitalTreatments', 'insuranceTreatments', 'hospitalInsurance'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveSchemaTable(tab)}
                      className={`font-mono text-[10px] px-2.5 py-1.5 rounded transition-all cursor-pointer ${
                        activeSchemaTable === tab 
                          ? 'bg-blue-600 text-white font-bold' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic SQL Rows Grid Inspector */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                    {activeSchemaTable === 'hospitals' && (
                      <tr>
                        <th className="p-3.5 pl-5 font-mono">id (PK)</th>
                        <th className="p-3.5">name</th>
                        <th className="p-3.5">location</th>
                        <th className="p-3.5">rating</th>
                        <th className="p-3.5">established</th>
                      </tr>
                    )}
                    {activeSchemaTable === 'treatments' && (
                      <tr>
                        <th className="p-3.5 pl-5 font-mono">id (PK)</th>
                        <th className="p-3.5">name</th>
                        <th className="p-3.5">category</th>
                        <th className="p-3.5 text-right pr-5">baseCost (₹)</th>
                      </tr>
                    )}
                    {activeSchemaTable === 'insuranceProviders' && (
                      <tr>
                        <th className="p-3.5 pl-5 font-mono">id (PK)</th>
                        <th className="p-3.5">name</th>
                        <th className="p-3.5">logoColor</th>
                        <th className="p-3.5">supportPhone</th>
                      </tr>
                    )}
                    {activeSchemaTable === 'hospitalTreatments' && (
                      <tr>
                        <th className="p-3.5 pl-5 font-mono">hospitalId (FK)</th>
                        <th className="p-3.5 font-mono">treatmentId (FK)</th>
                        <th className="p-3.5 text-right">priceModifier</th>
                        <th className="p-3.5 text-right pr-5">waitingDays</th>
                      </tr>
                    )}
                    {activeSchemaTable === 'insuranceTreatments' && (
                      <tr>
                        <th className="p-3.5 pl-5 font-mono">providerId (FK)</th>
                        <th className="p-3.5 font-mono">treatmentId (FK)</th>
                        <th className="p-3.5 text-right">coveragePercentage</th>
                        <th className="p-3.5 text-right pr-5">needsPreAuth</th>
                      </tr>
                    )}
                    {activeSchemaTable === 'hospitalInsurance' && (
                      <tr>
                        <th className="p-3.5 pl-5 font-mono">hospitalId (FK)</th>
                        <th className="p-3.5 font-mono">providerId (FK)</th>
                        <th className="p-3.5 pr-5">networkTier</th>
                      </tr>
                    )}
                  </thead>
                  
                  <tbody className="divide-y divide-slate-100 text-slate-600 font-medium">
                    {activeSchemaTable === 'hospitals' && hospitals.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 pl-5 font-mono text-blue-600 font-semibold">{row.id}</td>
                        <td className="p-3.5 text-slate-850 font-bold">{row.name}</td>
                        <td className="p-3.5 text-slate-500">{row.location}</td>
                        <td className="p-3.5 text-amber-600 font-bold">★ {row.rating}</td>
                        <td className="p-3.5 font-mono text-slate-400">{row.established}</td>
                      </tr>
                    ))}
                    {activeSchemaTable === 'treatments' && treatments.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 pl-5 font-mono text-indigo-600 font-semibold">{row.id}</td>
                        <td className="p-3.5 text-slate-850 font-bold">{row.name}</td>
                        <td className="p-3.5 text-slate-500">{row.category}</td>
                        <td className="p-3.5 text-right font-mono text-slate-800 pr-5 font-bold">₹{row.baseCost.toLocaleString()}</td>
                      </tr>
                    ))}
                    {activeSchemaTable === 'insuranceProviders' && insuranceProviders.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 pl-5 font-mono text-emerald-600 font-semibold">{row.id}</td>
                        <td className="p-3.5 text-slate-850 font-bold">{row.name}</td>
                        <td className="p-3.5">
                          <span className="inline-flex items-center gap-1.5">
                            <span className={`block h-2 w-2 rounded-full bg-${row.logoColor}-500`}></span>
                            <span className="font-mono text-[10px] text-slate-400">{row.logoColor}</span>
                          </span>
                        </td>
                        <td className="p-3.5 font-mono text-slate-500">{row.supportPhone}</td>
                      </tr>
                    ))}
                    {activeSchemaTable === 'hospitalTreatments' && hospitalTreatments.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 pl-5 font-mono text-slate-500">{row.hospitalId}</td>
                        <td className="p-3.5 font-mono text-slate-500">{row.treatmentId}</td>
                        <td className="p-3.5 text-right font-mono font-bold text-slate-700">{row.priceModifier}x</td>
                        <td className="p-3.5 text-right font-mono text-slate-500 pr-5">{row.waitingDays} days</td>
                      </tr>
                    ))}
                    {activeSchemaTable === 'insuranceTreatments' && insuranceTreatments.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 pl-5 font-mono text-slate-500">{row.providerId}</td>
                        <td className="p-3.5 font-mono text-slate-500">{row.treatmentId}</td>
                        <td className="p-3.5 text-right font-mono text-emerald-600 font-semibold">{row.coveragePercentage * 100}%</td>
                        <td className="p-3.5 text-right text-slate-500 pr-5">
                          {row.needsPreAuth ? (
                            <span className="bg-amber-50 text-amber-700 border border-amber-200 text-[10px] px-1.5 py-0.5 rounded font-bold">REQUIRED</span>
                          ) : (
                            <span className="text-slate-400">NO</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {activeSchemaTable === 'hospitalInsurance' && hospitalInsurance.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 pl-5 font-mono text-slate-500">{row.hospitalId}</td>
                        <td className="p-3.5 font-mono text-slate-500">{row.providerId}</td>
                        <td className="p-3.5 pr-5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            row.networkTier === 'Preferred' 
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' 
                              : 'bg-blue-50 text-blue-800 border border-blue-100'
                          }`}>
                            {row.networkTier}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Explanation note under our raw lookup lists */}
              <div className="bg-slate-50 p-4 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between gap-3">
                <span className="flex items-center gap-1">
                  <Info className="h-3.5 w-3.5 text-indigo-500" />
                  Showing real-time records mapped cleanly inside our Client memory context.
                </span>
                <span className="font-mono text-slate-400 font-semibold">{hospitals.length} H | {treatments.length} T | {insuranceProviders.length} I</span>
              </div>
            </div>

          </motion.div>
        )}
      </main>

      {/* Styled Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-blue-600 flex items-center justify-center font-bold text-[10px] text-white">
              C
            </div>
            <span className="text-xs text-slate-500 font-medium font-display">
              CareJoin Aggregator - Mathematical proof of PJNF join-resolution theory.
            </span>
          </div>
          <div className="flex gap-4 text-xs font-mono text-slate-400">
            <span>DATABASE: 5NF_STRUCTURE_RESOLVED</span>
            <span>PORT: 3000</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
