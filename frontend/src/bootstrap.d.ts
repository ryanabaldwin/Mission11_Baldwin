declare module 'bootstrap' {
  export class Modal {
    static getInstance(element: Element): Modal | null
    static getOrCreateI