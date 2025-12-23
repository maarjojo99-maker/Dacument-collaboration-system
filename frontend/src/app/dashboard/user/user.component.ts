import { Component, OnInit } from '@angular/core';
import { DocumentService } from '../../services/document.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { UserService } from '../../services/user.service';
import { FormsModule } from '@angular/forms';
import { PLATFORM_ID, Inject } from '@angular/core';

@Component({
    selector: 'app-user-dashboard',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './user.component.html',
    styleUrl: './user.component.css'
})
export class UserDashboardComponent implements OnInit {
    documents: any[] = [];
    users: any[] = [];
    selectedFile: File | null = null;
    currentUser: any;
    sharingDocId: string | null = null;
    selectedUserIdShare: string = '';

    constructor(
        private docService: DocumentService,
        private authService: AuthService,
        private userService: UserService,
        private router: Router,
        @Inject(PLATFORM_ID) private platformId: Object
    ) { }

    ngOnInit(): void {
        if (isPlatformBrowser(this.platformId)) {
            this.currentUser = this.authService.getUserPayload();
            this.loadDocuments();
            this.loadUsers();
        }
    }

    loadUsers() {
        this.userService.getUsersForSharing().subscribe(
            users => {
                const currentUserId = this.currentUser?.id;
                this.users = users.filter((u: any) => u._id !== currentUserId);
            },
            err => {
                console.error('FAILED to load users for sharing:', err);
            }
        );
    }

    loadDocuments() {
        this.docService.getDocuments().subscribe(
            docs => this.documents = docs,
            err => console.error('Error loading documents', err)
        );
    }

    onFileSelected(event: any) {
        this.selectedFile = event.target.files[0];
    }

    upload() {
        if (this.selectedFile) {
            this.docService.uploadDocument(this.selectedFile).subscribe(
                res => {
                    this.loadDocuments();
                    this.selectedFile = null;
                },
                err => alert(err.error?.message || 'Upload failed')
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

    isOwner(doc: any): boolean {
        return doc.owner._id === this.currentUser.id;
    }

    toggleShare(docId: string) {
        if (this.sharingDocId === docId) {
            this.sharingDocId = null;
        } else {
            this.sharingDocId = docId;
            this.selectedUserIdShare = '';
        }
    }

    confirmShare(docId: string) {
        if (this.selectedUserIdShare) {
            this.docService.shareDocument(docId, this.selectedUserIdShare).subscribe(
                () => {
                    alert('Shared successfully');
                    this.sharingDocId = null;
                    this.loadDocuments();
                },
                err => alert(err.error?.message || 'Share failed')
            );
        }
    }

    copyToClipboard(text: string) {
        navigator.clipboard.writeText(text).then(() => {
            alert('Copied to clipboard!');
        }, () => {
            alert('Failed to copy');
        });
    }

    openDoc(docId: string, fileName: string) {
        this.docService.downloadDocument(docId).subscribe(
            (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = fileName;
                // For direct viewing in tab (if browser supports)
                window.open(url, '_blank');
            },
            err => alert('Failed to open document')
        );
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
