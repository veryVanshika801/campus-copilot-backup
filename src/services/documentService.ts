import { INITIAL_DOCUMENTS, INITIAL_DOCUMENT_INSIGHTS } from '../data/mockData';
import { CampusDocument, DocumentCategory, DocumentInsight } from '../types';
import { API_CONFIG, apiRequest } from './api';

export const documentService = {
  async listDocuments(): Promise<{ documents: CampusDocument[]; insights: DocumentInsight[] }> {
    const result = await apiRequest<{ documents: CampusDocument[]; insights: DocumentInsight[] }>(
      API_CONFIG.endpoints.documents,
      { method: 'GET' },
      () => ({
        documents: INITIAL_DOCUMENTS,
        insights: INITIAL_DOCUMENT_INSIGHTS,
      })
    );
    return result.data;
  },

  async uploadDocument(file: File, category: DocumentCategory): Promise<CampusDocument> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    const result = await apiRequest<CampusDocument>(
      API_CONFIG.endpoints.documentsUpload,
      {
        method: 'POST',
        body: formData,
      },
      async () => {
        await new Promise((resolve) => setTimeout(resolve, 800));
        const sizeKb = Math.max(120, Math.round(file.size / 1024));
        const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
        const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');

        return {
          id: `doc-${Date.now()}`,
          title: cleanTitle || 'Uploaded Campus Notice',
          fileName: file.name,
          uploadDate: '2026-11-27',
          category,
          status: 'Indexed',
          pageCount: Math.max(2, Math.min(18, Math.round(sizeKb / 180) + 2)),
          sizeLabel,
          summary: `Mock document ingestion completed for "${file.name}". Ready for vector indexing via ChromaDB when connected to the Python Flask backend.`,
          keyClauses: [
            `Classified under ${category} via frontend demo document pipeline.`,
            'Date entities, deadline clauses, and room references extracted for preview.',
          ],
        };
      }
    );

    return result.data;
  },
};
