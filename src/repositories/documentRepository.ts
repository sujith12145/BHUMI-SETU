import { DocumentItem } from '../types';
import { DOCUMENTS_DATA } from '../data/mockData';

export const documentRepository = {
  getDocuments: async (): Promise<DocumentItem[]> => {
    return DOCUMENTS_DATA;
  },

  getDocumentById: async (id: string): Promise<DocumentItem | undefined> => {
    return DOCUMENTS_DATA.find((d) => d.id === id);
  },
};
