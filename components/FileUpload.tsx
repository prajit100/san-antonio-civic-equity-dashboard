import React, { ChangeEvent } from 'react';
import { Upload, FileCheck, AlertCircle } from 'lucide-react';
import { UploadState } from '../types';

interface FileUploadProps {
  files: UploadState;
  setFiles: React.Dispatch<React.SetStateAction<UploadState>>;
  onProcess: () => void;
  isProcessing: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ files, setFiles, onProcess, isProcessing }) => {
  
  const handleFileChange = (key: keyof UploadState) => (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFiles((prev) => ({ ...prev, [key]: e.target.files![0] }));
    }
  };

  const isReady = files.rent && files.income && files.transit;

  const UploadBox = ({ label, fileKey, description }: { label: string; fileKey: keyof UploadState, description: string }) => (
    <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors relative bg-white">
      <input
        type="file"
        accept=".csv"
        onChange={handleFileChange(fileKey)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className="bg-blue-50 p-3 rounded-full mb-3">
        {files[fileKey] ? <FileCheck className="w-6 h-6 text-blue-600" /> : <Upload className="w-6 h-6 text-slate-400" />}
      </div>
      <h3 className="font-semibold text-slate-800">{label}</h3>
      <p className="text-xs text-slate-500 mt-1">{files[fileKey] ? files[fileKey]?.name : description}</p>
      {files[fileKey] && <p className="text-xs text-green-600 font-medium mt-2">Ready</p>}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto mt-10 px-4">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Upload Datasets</h2>
        <p className="text-slate-500">Please upload the required CSV files to generate the dashboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <UploadBox label="Rent Data" fileKey="rent" description="rent.csv (zip, median_rent)" />
        <UploadBox label="Income Data" fileKey="income" description="income.csv (zip, median_income)" />
        <UploadBox label="Transit Data" fileKey="transit" description="transit.csv (zip, bus_stops)" />
      </div>

      <div className="flex justify-center">
        <button
          onClick={onProcess}
          disabled={!isReady || isProcessing}
          className={`
            px-8 py-3 rounded-lg font-semibold shadow-md transition-all
            ${isReady && !isProcessing
              ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg' 
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
          `}
        >
          {isProcessing ? 'Processing...' : 'Generate Dashboard'}
        </button>
      </div>
      
      {!isReady && (
        <div className="flex items-center justify-center mt-4 text-sm text-amber-600 gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>All three files are required to continue.</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
