import React, { useState, useCallback, useRef } from 'react';
import { 
  Upload, 
  File, 
  FileText, 
  Image, 
  FileSpreadsheet, 
  X, 
  CheckCircle, 
  AlertCircle,
  Check
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { cn } from '../../lib/utils';
import { apiService } from '../../services/api';

interface UploadedFile {
  id: string;
  file: File;
  status: 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  preview?: string;
}

interface DocumentUploadProps {
  folderId: number;
  onUploadComplete?: (files: UploadedFile[]) => void;
  onClose?: () => void;
  maxFiles?: number;
  maxSize?: number; // in MB
  acceptedTypes?: string[];
}

const DocumentUpload: React.FC<DocumentUploadProps> = ({
  folderId,
  onUploadComplete,
  onClose,
  maxFiles = 10,
  maxSize = 50, // 50MB
  acceptedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ]
}) => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [uploadResults, setUploadResults] = useState<{
    successful: UploadedFile[];
    failed: UploadedFile[];
  }>({ successful: [], failed: [] });

  const getFileIcon = (file: File) => {
    const type = file.type;
    if (type.includes('pdf')) return <FileText className="h-8 w-8 text-red-500" />;
    if (type.includes('word') || type.includes('document')) return <FileText className="h-8 w-8 text-blue-500" />;
    if (type.includes('excel') || type.includes('spreadsheet')) return <FileSpreadsheet className="h-8 w-8 text-green-500" />;
    if (type.includes('image')) return <Image className="h-8 w-8 text-purple-500" />;
    return <File className="h-8 w-8 text-gray-500" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = async (filesToUpload: UploadedFile[]) => {
    setIsUploading(true);
    
    for (const fileItem of filesToUpload) {
      try {
        // Simulate upload progress
        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise(resolve => setTimeout(resolve, 100));
          setFiles(prev => prev.map(f => 
            f.id === fileItem.id 
              ? { ...f, progress }
              : f
          ));
        }

        // Upload file to API
        await apiService.uploadDocument(
          folderId,
          fileItem.file
        );

        setFiles(prev => prev.map(f => 
          f.id === fileItem.id 
            ? { ...f, status: 'success', progress: 100 }
            : f
        ));
      } catch (error) {
        setFiles(prev => prev.map(f => 
          f.id === fileItem.id 
            ? { 
                ...f, 
                status: 'error', 
                error: error instanceof Error ? error.message : 'Upload failed'
              }
            : f
        ));
      }
    }
    
    setIsUploading(false);
    
    // Prepare results for confirmation
    const successful = files.filter(f => f.status === 'success');
    const failed = files.filter(f => f.status === 'error');
    
    setUploadResults({ successful, failed });
    setShowConfirmation(true);
    
    onUploadComplete?.(files);
  };

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    const newFiles: UploadedFile[] = selectedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: 'uploading',
      progress: 0
    }));

    setFiles(prev => [...prev, ...newFiles]);
    uploadFiles(newFiles);
  }, [uploadFiles]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    const droppedFiles = Array.from(event.dataTransfer.files);
    if (droppedFiles.length === 0) return;

    const newFiles: UploadedFile[] = droppedFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: 'uploading',
      progress: 0
    }));

    setFiles(prev => [...prev, ...newFiles]);
    uploadFiles(newFiles);
  }, [uploadFiles]);

  const removeFile = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleContinueUpload = () => {
    setShowConfirmation(false);
    setFiles([]);
    setUploadResults({ successful: [], failed: [] });
  };

  const handleFinish = () => {
    setShowConfirmation(false);
    setFiles([]);
    setUploadResults({ successful: [], failed: [] });
    onClose?.();
  };

  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragEnter = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
  }, []);

  const successfulUploads = files.filter(f => f.status === 'success').length;
  const failedUploads = files.filter(f => f.status === 'error').length;

  // Si on affiche la confirmation, ne pas afficher la zone d'upload
  if (showConfirmation) {
    return (
      <div className="space-y-6">
        {/* Confirmation Screen */}
        <Card className="card-modern">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Upload terminé !
              </h3>
              
              <div className="space-y-2 mb-6">
                {uploadResults.successful.length > 0 && (
                  <p className="text-green-600 font-medium">
                    ✅ {uploadResults.successful.length} fichier(s) uploadé(s) avec succès
                  </p>
                )}
                {uploadResults.failed.length > 0 && (
                  <p className="text-red-600 font-medium">
                    ❌ {uploadResults.failed.length} fichier(s) échoué(s)
                  </p>
                )}
              </div>

              {/* Détails des erreurs */}
              {uploadResults.failed.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
                  <h4 className="font-medium text-red-800 mb-2">Détails des erreurs :</h4>
                  <div className="space-y-1">
                    {uploadResults.failed.map((file) => (
                      <p key={file.id} className="text-sm text-red-700">
                        • {file.file.name}: {file.error}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={handleContinueUpload}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Charger d'autres documents
                </Button>
                <Button
                  onClick={handleFinish}
                  className="flex items-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  Terminer
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
        <Card className="card-modern">
          <CardContent className="p-6">
            <div
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
                isDragActive 
                  ? "border-blue-500 bg-blue-50" 
                  : "border-gray-300 hover:border-gray-400",
                isUploading && "opacity-50 cursor-not-allowed"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={acceptedTypes.join(',')}
                onChange={handleFileSelect}
                className="hidden"
                disabled={isUploading}
              />
              <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {isDragActive ? 'Déposez les fichiers ici' : 'Glissez-déposez vos fichiers'}
              </h3>
              <p className="text-gray-600 mb-4">
                ou cliquez pour sélectionner des fichiers
              </p>
              <div className="text-sm text-gray-500 space-y-1">
                <p>Types acceptés: PDF, Word, Excel, PowerPoint, Images, Texte</p>
                <p>Taille max: {maxSize}MB par fichier</p>
                <p>Maximum: {maxFiles} fichiers</p>
              </div>
            </div>
          </CardContent>
        </Card>

      {/* Upload Progress */}
      {files.length > 0 && (
        <Card className="card-modern">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Fichiers en cours d'upload
              </h3>
              <div className="flex items-center space-x-4">
                {successfulUploads > 0 && (
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {successfulUploads} réussis
                  </Badge>
                )}
                {failedUploads > 0 && (
                  <Badge variant="destructive">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    {failedUploads} échoués
                  </Badge>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {files.map((fileItem) => (
                <div key={fileItem.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                  <div className="flex-shrink-0">
                    {getFileIcon(fileItem.file)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {fileItem.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(fileItem.file.size)}
                    </p>
                    
                    {fileItem.status === 'uploading' && (
                      <div className="mt-2">
                        <Progress value={fileItem.progress} className="h-2" />
                        <p className="text-xs text-gray-500 mt-1">
                          {fileItem.progress}% uploadé
                        </p>
                      </div>
                    )}
                    
                    {fileItem.status === 'error' && fileItem.error && (
                      <p className="text-xs text-red-500 mt-1">
                        Erreur: {fileItem.error}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {fileItem.status === 'success' && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                    {fileItem.status === 'error' && (
                      <AlertCircle className="h-5 w-5 text-red-500" />
                    )}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(fileItem.id)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DocumentUpload;
