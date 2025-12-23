import { Component, OnInit } from '@angular/core';
import { DocumentService } from '../../services/document.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './admin.component.html',
    styleUrl: './admin.component.css'
})
export class AdminDashboardComponent implements OnInit {
    users: any[] = [];
    documents: any[] = [];
    currentUser: any;

    constructor(
        private docService: DocumentService,
        private userService: UserService,
        private authService: AuthService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.currentUser = this.authService.getUserPayload();
        this.loadUsers();
        this.loadDocuments();
    }

    loadUsers() {
        this.userService.getUsers().subscribe(
            u => this.users = u,
            err => console.error('Error loading users', err)
        );
    }

    loadDocuments() {
        this.docService.getDocuments().subscribe(
            docs => this.documents = docs,
            err => console.error('Error loading documents', err)
        );
    }

    changeRole(id: string, role: string) {
        this.userService.updateRole(id, role).subscribe(
            () => this.loadUsers(),
            err => alert('Failed to update role')
        );
    }

    deleteUser(id: string) {
        if (confirm('Delete user?')) {
            this.userService.deleteUser(id).subscribe(
                () => this.loadUsers(),
                err => alert('Failed to delete user')
            );
        }
    }

    deleteDoc(id: string) {
        if (confirm('Are you sure you want to delete this document?')) {
            this.docService.deleteDocument(id).subscribe(
                () => this.loadDocuments(),
                err => alert(err.error?.message || 'Delete failed')
            );
        }
    }

    openDoc(docId: string, fileName: string) {
        this.docService.downloadDocument(docId).subscribe(
            (blob) => {
                const url = window.URL.createObjectURL(blob);
                window.open(url, '_blank');
            },
            err => alert('Failed to open document')
        );
    }

    copyToClipboard(text: string) {
        navigator.clipboard.writeText(text).then(() => {
            alert('Copied to clipboard!');
        }, () => {
            alert('Failed to copy');
        });
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
