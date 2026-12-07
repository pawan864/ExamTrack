'use client'

import { useState, useRef } from 'react'
import { Folder as FolderIcon, FileText, File, Plus, ArrowLeft, Trash2, X, Upload, ChevronRight, Download, Eye, Image as ImageIcon } from 'lucide-react'
import { createFolder, createResource, deleteFolder, deleteResource } from './actions'
import { Button } from '@/components/ui/button'

export function ResourcesClient({ initialFolders, initialResources }: { initialFolders: any[], initialResources: any[] }) {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false)
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [resourceType, setResourceType] = useState<'file' | 'note'>('file')
  
  // Viewer States
  const [viewFile, setViewFile] = useState<{url: string, type: string, name: string} | null>(null)
  const [viewNote, setViewNote] = useState<{title: string, content: string} | null>(null)

  // Current Level Filtering
  const currentFolders = initialFolders.filter(f => (f.parentId || null) === currentFolderId)
  const currentResources = initialResources.filter(r => (r.folderId || null) === currentFolderId)

  // Breadcrumb generation
  const breadcrumbs = []
  let curr = currentFolderId
  while (curr) {
    const folder = initialFolders.find(f => f._id === curr)
    if (folder) {
      breadcrumbs.unshift(folder)
      curr = folder.parentId || null
    } else {
      break
    }
  }

  const handleCreateFolder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const name = formData.get('name') as string
    if (name) {
      await createFolder(name, currentFolderId || undefined)
      setIsFolderModalOpen(false)
    }
  }

  const handleCreateResource = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsUploading(true)
    const formData = new FormData(e.currentTarget)
    const type = formData.get('type') as string
    
    try {
      const serverFormData = new FormData()
      serverFormData.append('title', formData.get('title') as string)
      serverFormData.append('type', type)
      if (currentFolderId) {
        serverFormData.append('folderId', currentFolderId)
      }

      if (type === 'file') {
        const fileInput = (e.currentTarget.elements.namedItem('file') as HTMLInputElement)
        const file = fileInput.files?.[0]
        if (!file) throw new Error("Please select a file")
        
        // Massive file upload bypass
        const fileBuffer = await file.arrayBuffer()
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'X-File-Name': encodeURIComponent(file.name),
            'X-File-Type': file.type || 'application/octet-stream',
          },
          body: fileBuffer
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Upload failed')

        serverFormData.append('fileUrl', data.fileUrl)
        serverFormData.append('fileName', file.name)
        serverFormData.append('fileType', file.type)
      } else {
        serverFormData.append('content', formData.get('content') as string)
      }

      await createResource(serverFormData)
      setIsResourceModalOpen(false)
    } catch (err: any) {
      alert(err.message || 'Failed to create resource')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div>
      {/* Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar whitespace-nowrap text-lg font-semibold text-slate-800 dark:text-slate-200">
          <button 
            onClick={() => setCurrentFolderId(null)}
            className={`hover:text-blue-600 transition-colors ${!currentFolderId ? 'text-blue-600 dark:text-blue-400' : ''}`}
          >
            My Drive
          </button>
          {breadcrumbs.map(b => (
            <div key={b._id} className="flex items-center gap-2">
              <ChevronRight className="w-4 h-4 text-slate-400" />
              <button 
                onClick={() => setCurrentFolderId(b._id)}
                className={`hover:text-blue-600 transition-colors ${currentFolderId === b._id ? 'text-blue-600 dark:text-blue-400' : ''}`}
              >
                {b.name}
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" onClick={() => setIsFolderModalOpen(true)} className="gap-2">
            <FolderIcon className="w-4 h-4" /> New Folder
          </Button>
          <Button onClick={() => setIsResourceModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Add File/Note
          </Button>
        </div>
      </div>

      {/* Grid */}
      {currentFolders.length === 0 && currentResources.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
          <FolderIcon className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p>This folder is empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          
          {/* Folders */}
          {currentFolders.map(folder => (
            <div 
              key={folder._id}
              onClick={() => setCurrentFolderId(folder._id)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all group relative"
            >
              <button 
                onClick={(e) => { e.stopPropagation(); deleteFolder(folder._id) }}
                className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <FolderIcon className="w-10 h-10 text-blue-500 mb-3" />
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{folder.name}</h3>
            </div>
          ))}

          {/* Resources */}
          {currentResources.map(resource => (
            <div 
              key={resource._id}
              onClick={() => {
                if (resource.type === 'note') setViewNote({ title: resource.title, content: resource.content })
                else setViewFile({ url: resource.fileUrl, type: resource.fileType || '', name: resource.fileName || resource.title })
              }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all group relative"
            >
              <button 
                onClick={(e) => { e.stopPropagation(); deleteResource(resource._id) }}
                className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              {resource.type === 'note' ? (
                <FileText className="w-10 h-10 text-orange-500 mb-3" />
              ) : resource.fileType?.includes('image') ? (
                <ImageIcon className="w-10 h-10 text-green-500 mb-3" />
              ) : (
                <File className="w-10 h-10 text-red-500 mb-3" />
              )}
              
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 truncate text-sm mb-1">{resource.title}</h3>
              <p className="text-xs text-slate-400 uppercase tracking-wider">{resource.type === 'note' ? 'Note' : 'File'}</p>
            </div>
          ))}

        </div>
      )}

      {/* Create Folder Modal */}
      {isFolderModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create Folder</h2>
              <button onClick={() => setIsFolderModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateFolder}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Folder Name</label>
                <input 
                  type="text" 
                  name="name"
                  required
                  autoFocus
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Mathematics"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsFolderModalOpen(false)}>Cancel</Button>
                <Button type="submit">Create</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Resource Modal */}
      {isResourceModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Add Study Resource</h2>
              <button onClick={() => setIsResourceModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateResource}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                <input 
                  type="text" 
                  name="title"
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Chapter 1 Notes"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
                <select 
                  name="type" 
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as 'file' | 'note')}
                >
                  <option value="file">Upload File (PDF/Image)</option>
                  <option value="note">Write Note</option>
                </select>
              </div>

              {resourceType === 'file' ? (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Upload File (Max 100MB)</label>
                  <input 
                    type="file" 
                    name="file"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-slate-900 dark:text-white"
                  />
                </div>
              ) : (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Content</label>
                  <textarea 
                    name="content"
                    required
                    rows={8}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none custom-scrollbar"
                    placeholder="Write your notes here..."
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="outline" onClick={() => setIsResourceModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isUploading}>
                  {isUploading ? 'Saving...' : 'Save Resource'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Note Viewer Modal */}
      {viewNote && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate pr-4">{viewNote.title}</h2>
              <button onClick={() => setViewNote(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 bg-slate-100 dark:bg-slate-800 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar whitespace-pre-wrap text-slate-700 dark:text-slate-300">
              {viewNote.content}
            </div>
          </div>
        </div>
      )}

      {/* File Viewer Modal */}
      {viewFile && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-5xl h-[90vh] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate pr-4">{viewFile.name}</h2>
              <div className="flex items-center gap-3">
                <a 
                  href={viewFile.url} 
                  download={viewFile.name}
                  className="flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" /> Download Original
                </a>
                <button onClick={() => setViewFile(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 bg-slate-100 dark:bg-slate-800 p-2 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 overflow-hidden relative">
              {viewFile.type.includes('image') ? (
                <div className="w-full h-full flex items-center justify-center p-4">
                  <img src={viewFile.url} alt="Document View" className="max-w-full max-h-full object-contain rounded-lg shadow-sm" />
                </div>
              ) : (
                <iframe src={viewFile.url} className="w-full h-full border-none" title="Document Viewer" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
