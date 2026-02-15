import axios, { AxiosInstance, AxiosResponse } from 'axios';
import * as fs from 'fs';
import * as path from 'path';

export interface BookEntry {
  bib_key: string;
  info_url: string;
  preview: string;
  preview_url: string;
  thumbnail_url?: string;
}

export interface BookData {
  [key: string]: BookEntry;
}

export class OpenLibraryClient {
  private client: AxiosInstance;
  private baseURL: string = 'https://openlibrary.org/api';
  private responseTime: number = 0;

  constructor() {
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Accept': 'application/json'
      }
    });
  }

  async getBooks(bibkeys: string, format: string = 'json'): Promise<AxiosResponse<BookData>> {
    const startTime = Date.now();
    
    try {
      const response = await this.client.get('/books', {
        params: {
          bibkeys,
          format
        }
      });
      
      this.responseTime = Date.now() - startTime;
      return response;
    } catch (error) {
      this.responseTime = Date.now() - startTime;
      throw error;
    }
  }

  getResponseTime(): number {
    return this.responseTime;
  }

  async downloadImage(url: string, filename: string): Promise<void> {
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer'
      });

      const downloadsDir = path.join(process.cwd(), 'test-results', 'images', 'downloaded');
      
      if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir, { recursive: true });
      }

      const filepath = path.join(downloadsDir, filename);
      fs.writeFileSync(filepath, response.data);
    } catch (error) {
      console.error(`Failed to download image from ${url}:`, error);
      throw error;
    }
  }

  async downloadAllThumbnails(bookData: BookData): Promise<string[]> {
    const downloadedFiles: string[] = [];
    
    for (const [key, book] of Object.entries(bookData)) {
      if (book.thumbnail_url) {
        const filename = `${key.replace(/:/g, '_')}.jpg`;
        await this.downloadImage(book.thumbnail_url, filename);
        downloadedFiles.push(filename);
      }
    }
    
    return downloadedFiles;
  }

  getResultCount(data: BookData): number {
    return Object.keys(data).length;
  }

  hasRequiredFields(book: BookEntry): boolean {
    return Boolean(book.bib_key && book.info_url && book.preview && book.preview_url);
  }

  hasThumbnail(book: BookEntry): boolean {
    return book.thumbnail_url !== undefined && book.thumbnail_url !== '';
  }
}
