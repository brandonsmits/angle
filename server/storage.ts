// Storage interface for the application
// Currently using in-memory storage as there's no need for persistent data in this app
// The app generates ads client-side from uploaded images

export interface IStorage {}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
