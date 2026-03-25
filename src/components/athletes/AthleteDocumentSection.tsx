import React, { useState, useRef } from 'react'
import {
  Plus,
  X,
  Camera,
  Image as ImageIcon,
  FileText,
  ClipboardList,
  Book,
  Brain,
  File,
  FileIcon,
  Trash2,
  Edit2,
  Eye,
} from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { compressImageForUpload } from '@/lib/imageCompression'
import { DocumentAttachmentViewer } from '@/components/athletes/DocumentAttachmentViewer'

export interface DocumentEntry {
  id: string // local generic id
  type: string
  title: string
  issuedAt: string
  validUntil: string
  description: string
  file: File | null
  fileUrl?: string
  fileName?: string
  attachments?: Array<{
    id: number | string
    fileName: string
    filePath: string
    fileType: string
    fileSize?: number
  }>
}

interface AthleteDocumentSectionProps {
  documents: DocumentEntry[]
  onChange: (docs: DocumentEntry[]) => void
  onRemoveDocument?: (docId: string | number) => void
}

const DOC_TYPES = [
  { id: 'exame_medico', label: 'Exame Médico', icon: ClipboardList, color: 'text-orange-500' },
  {
    id: 'atestado_escolar',
    label: 'Atestado De Frequência Escolar',
    icon: Book,
    color: 'text-blue-500',
  },
  { id: 'laudo_medico', label: 'Laudo Médico', icon: FileText, color: 'text-green-500' },
  { id: 'laudo_psicologico', label: 'Laudo Psicológico', icon: Brain, color: 'text-pink-500' },
  { id: 'outro', label: 'Outro Documento', icon: File, color: 'text-gray-500' },
]

export function AthleteDocumentSection({
  documents,
  onChange,
  onRemoveDocument,
}: AthleteDocumentSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [step, setStep] = useState<1 | 2>(1)
  const [editingDocId, setEditingDocId] = useState<string | null>(null)

  // Formulário do documento
  const [docType, setDocType] = useState('')
  const [title, setTitle] = useState('')
  const [issuedAt, setIssuedAt] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const editingDocument = editingDocId ? documents.find((doc) => doc.id === editingDocId) : null
  const [previewDocId, setPreviewDocId] = useState<string | null>(null)

  const getDocumentAttachments = (doc: DocumentEntry | undefined) => {
    if (!doc) return []

    // Se tem attachments do servidor, usa eles
    if (doc.attachments && doc.attachments.length > 0) {
      return doc.attachments
    }

    // Se tem arquivo novo (file), cria attachment temporário
    if (doc.file) {
      return [
        {
          id: `preview-${doc.id}`,
          fileName: doc.file.name,
          filePath: URL.createObjectURL(doc.file),
          fileType: doc.file.type,
          fileSize: doc.file.size,
        },
      ]
    }

    // Se tem fileUrl (fallback para compatibilidade)
    if (doc.fileUrl) {
      return [
        {
          id: doc.id,
          fileName: doc.fileName || 'Documento',
          filePath: doc.fileUrl,
          fileType: 'image',
          fileSize: 0,
        },
      ]
    }
    return []
  }

  const openNewDocumentMenu = () => {
    setEditingDocId(null)
    setDocType('')
    setTitle('')
    setIssuedAt('')
    setValidUntil('')
    setDescription('')
    setFile(null)
    setFileError(null)
    setStep(1)
    setIsModalOpen(true)
  }

  const editDocument = (doc: DocumentEntry) => {
    setEditingDocId(doc.id)
    setDocType(doc.type)
    setTitle(doc.title)
    setIssuedAt(doc.issuedAt)
    setValidUntil(doc.validUntil)
    setDescription(doc.description)
    setFile(doc.file)
    setFileError(null)
    setStep(2)
    setIsModalOpen(true)
  }

  const deleteDocument = (id: string) => {
    onChange(documents.filter((d) => d.id !== id))
    onRemoveDocument?.(id)
  }

  const handleSelectType = (selectedType: string, defaultTitle: string) => {
    setDocType(selectedType)
    setTitle(defaultTitle)
    setStep(2)
  }

  const handleSave = () => {
    if (!title.trim()) return

    const newDoc: DocumentEntry = {
      id: editingDocId || Math.random().toString(36).substring(7),
      type: docType,
      title: title.trim(),
      issuedAt,
      validUntil,
      description,
      file,
      // If it has fileUrl, we preserve it unless a new file is uploaded
      fileUrl: editingDocument?.fileUrl,
      fileName: file ? file.name : editingDocument?.fileName,
    }

    if (editingDocId) {
      onChange(documents.map((d) => (d.id === editingDocId ? newDoc : d)))
    } else {
      onChange([...documents, newDoc])
    }

    setIsModalOpen(false)
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFileError(null)

    try {
      const processedFile = selectedFile.type.startsWith('image/')
        ? await compressImageForUpload(selectedFile, {
            maxWidth: 1400,
            maxHeight: 1400,
            maxSizeMB: 0.75,
            quality: 0.82,
          })
        : selectedFile

      setFile(processedFile)
    } catch {
      setFileError('Nao foi possivel processar o arquivo selecionado.')
    }

    e.target.value = ''
  }

  return (
    <div className="space-y-4">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">
        Documentos
      </label>

      {documents.length > 0 && (
        <div className="grid grid-cols-1 gap-3 mb-4">
          {documents.map((doc) => {
            const typeDef = DOC_TYPES.find((t) => t.id === doc.type) || DOC_TYPES[4]
            const Icon = typeDef.icon
            return (
              <div
                key={doc.id}
                className="flex flex-col p-3 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm gap-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-md bg-gray-100 dark:bg-gray-800 ${typeDef.color}`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {doc.title}
                      </h4>
                      {doc.fileName && (
                        <p className="text-xs text-blue-500 mt-0.5 truncate max-w-[200px]">
                          {doc.fileName}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getDocumentAttachments(doc).length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPreviewDocId(doc.id)}
                        className="p-1.5 text-gray-500 hover:text-green-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                        title="Visualizar documento"
                      >
                        <Eye size={16} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => editDocument(doc)}
                      className="p-1.5 text-gray-500 hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDocument(doc.id)}
                      className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Botão de Adicionar */}
      <button
        type="button"
        onClick={openNewDocumentMenu}
        className="w-full border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors bg-transparent"
      >
        <Plus className="w-8 h-8 text-gray-400 mb-2" />
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Adicionar Documento</p>
        <p className="text-xs text-gray-500">Atestados, laudos, exames...</p>
      </button>

      {/* Modais em um único Dialog baseados no Step */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-h-[92vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl border border-gray-200 bg-white p-0 shadow-xl dark:border-gray-700 dark:bg-[#2b2f36]">
          <DialogTitle className="sr-only">Documento</DialogTitle>
          <DialogDescription className="sr-only">Gerenciar arquivo</DialogDescription>

          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {step === 1 ? 'Adicionar Documento' : 'Editar Documento'}
            </h2>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X size={20} />
            </button>
          </div>

          <div className="max-h-[calc(92vh-88px)] overflow-y-auto p-6">
            {step === 1 ? (
              <div className="space-y-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
                  Selecione o tipo de documento:
                </p>
                <div className="space-y-3">
                  {DOC_TYPES.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleSelectType(type.id, type.label)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-orange-500 dark:hover:border-orange-500 transition-colors bg-transparent text-left"
                    >
                      <type.icon className={type.color} size={20} />
                      <span className="text-sm font-semibold text-gray-900 dark:text-orange-500/90">
                        {type.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Título do Documento *
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-1 focus:ring-orange-500 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Data de Emissão
                    </label>
                    <input
                      type="date"
                      value={issuedAt}
                      onChange={(e) => setIssuedAt(e.target.value)}
                      className="w-full bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                    />
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                      Quando o documento foi emitido
                    </p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      Data de Validade
                    </label>
                    <input
                      type="date"
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      className="w-full bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                    />
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                      Quando o documento expira
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mt-2">
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Fotos / Arquivos
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors"
                    >
                      <Camera size={18} /> Câmera
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors"
                    >
                      <ImageIcon size={18} /> Galeria
                    </button>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      ref={cameraInputRef}
                      onChange={handleFileChange}
                    />
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                    />
                  </div>

                  <div className="bg-[#1e2330] dark:bg-[#1a1f2b] p-3 rounded-lg flex items-center gap-3 border border-gray-200 dark:border-none">
                    <div className="text-blue-500 bg-blue-500/10 p-1.5 rounded-full">
                      <FileIcon size={16} />
                    </div>
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate pr-2">
                      {file
                        ? file.name
                        : editingDocument?.fileName || 'Adicione fotos ou arquivos do documento'}
                    </span>
                  </div>

                  {!file && editingDocument?.fileUrl && (
                    <a
                      href={editingDocument.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block text-xs font-medium text-blue-600 underline dark:text-blue-400"
                    >
                      Visualizar arquivo atual
                    </a>
                  )}

                  {fileError && <p className="text-xs text-red-500">{fileError}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                    Descrição (opcional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white min-h-[80px]"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-transparent border-gray-600 text-gray-300 hover:text-white hover:bg-gray-800 font-bold h-11"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSave}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white border-none font-bold h-11"
                    disabled={!title.trim()}
                  >
                    {editingDocId ? 'Atualizar' : 'Salvar'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {previewDocId && (
        <DocumentAttachmentViewer
          attachments={getDocumentAttachments(documents.find((doc) => doc.id === previewDocId))}
          documentTitle={documents.find((doc) => doc.id === previewDocId)?.title || 'Documento'}
          isOpen={!!previewDocId}
          onClose={() => setPreviewDocId(null)}
        />
      )}
    </div>
  )
}
