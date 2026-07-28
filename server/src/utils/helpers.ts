import { v4 as uuidv4 } from 'uuid';

export function generateId(): string {
    return uuidv4();
}

export function formatDateTime(date: Date = new Date()): string {
    return date.toISOString().replace('T', ' ').substring(0, 19);
}

export function paginate(page: number = 1, pageSize: number = 20) {
    const offset = (page - 1) * pageSize;
    return { offset, limit: pageSize };
}
