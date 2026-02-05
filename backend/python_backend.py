from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import time
import sys
import os

class DocShareHandler(BaseHTTPRequestHandler):
    
    def _send_response(self, status, data):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()
        self.wfile.write(json.dumps(data).encode('utf-8'))
    
    def do_OPTIONS(self):
        self._send_response(200, {})
    
    def do_GET(self):
        print(f"📨 GET {self.path}")
        
        # Remove query parameters for path matching
        path = self.path.split('?')[0]
        
        if path == '/api/health':
            self._send_response(200, {
                "status": "UP",
                "service": "DocShare Python Backend",
                "timestamp": time.time(),
                "version": "1.0.0"
            })
            
        elif path == '/api/public/info':
            self._send_response(200, {
                "name": "DocShare API",
                "description": "Python Backend for Testing",
                "version": "1.0.0",
                "environment": "development"
            })
            
        elif path == '/api/auth/test':
            self._send_response(200, {
                "status": "OK",
                "message": "Auth endpoint is working"
            })
            
        elif path == '/api/auth/me':
            # Get token from header
            auth_header = self.headers.get('Authorization', '')
            if auth_header.startswith('Bearer '):
                token = auth_header[7:]
                # Return user based on token
                self._send_response(200, {
                    "id": 1,
                    "username": "demo_user",
                    "email": "demo@docshare.com",
                    "first_name": "Demo",
                    "last_name": "User",
                    "role": "USER",
                    "wallet_balance": 1250.0,
                    "total_documents": 12,
                    "created_at": "2024-01-01 10:00:00"
                })
            else:
                self._send_response(401, {"error": "Unauthorized"})
                
        elif path == '/api/wallet/my-wallet':
            # Mock wallet data
            self._send_response(200, {
                "id": 1,
                "userId": 1,
                "balance": 1250.50,
                "createdAt": "2024-01-01T10:00:00",
                "updatedAt": "2024-02-04T15:30:00",
                "transactions": [
                    {
                        "id": 1,
                        "type": "CREDIT",
                        "amount": 200.00,
                        "description": "Welcome bonus",
                        "date": "2024-01-01T10:00:00"
                    },
                    {
                        "id": 2,
                        "type": "DEBIT",
                        "amount": -50.00,
                        "description": "Document purchase",
                        "date": "2024-01-15T14:30:00"
                    }
                ]
            })
            
        elif path == '/api/documents':
            # Mock documents list with pagination
            import urllib.parse
            from urllib.parse import parse_qs
            
            # Parse query parameters
            query_params = {}
            if '?' in self.path:
                query_string = self.path.split('?')[1]
                query_params = parse_qs(query_string)
            
            page = int(query_params.get('page', [0])[0])
            size = int(query_params.get('size', [10])[0])
            
            mock_documents = []
            for i in range(1, size + 1):
                doc_id = page * size + i
                mock_documents.append({
                    "id": doc_id,
                    "title": f"Sample Document {doc_id}",
                    "description": f"This is a sample document number {doc_id} for testing purposes.",
                    "author": "Test Author",
                    "price": 10.00 * (i % 5),
                    "category": ["Education", "Technology"][i % 2],
                    "downloadCount": 100 + i * 10,
                    "rating": 4.5 - (i % 10) * 0.1,
                    "createdAt": f"2024-01-{i:02d}T10:00:00",
                    "updatedAt": f"2024-02-{i:02d}T15:30:00"
                })
            
            self._send_response(200, {
                "content": mock_documents,
                "page": page,
                "size": size,
                "totalElements": 100,
                "totalPages": 10,
                "last": page >= 9
            })
            
        elif path == '/api/library/my-documents':
            # Mock library documents
            self._send_response(200, {
                "content": [
                    {
                        "id": 1,
                        "title": "Python Programming Guide",
                        "author": "Python Expert",
                        "purchasedDate": "2024-01-15T14:30:00",
                        "downloadsLeft": 3
                    },
                    {
                        "id": 2,
                        "title": "Spring Boot Tutorial",
                        "author": "Java Guru",
                        "purchasedDate": "2024-01-20T11:45:00",
                        "downloadsLeft": 5
                    }
                ],
                "totalElements": 2,
                "totalPages": 1
            })
            
        else:
            self._send_response(404, {
                "error": "Not found",
                "path": self.path,
                "message": "This endpoint is not implemented in the Python backend"
            })
    
    def do_POST(self):
        try:
            content_length = self.headers.get('Content-Length')
            
            # Handle empty body (like logout)
            if content_length:
                content_length = int(content_length)
                body = self.rfile.read(content_length)
                data = json.loads(body.decode('utf-8')) if body else {}
            else:
                data = {}
            
            print(f"📨 POST {self.path}: {data if data else 'Empty body'}")
            
            path = self.path.split('?')[0]
            
            if path == '/api/auth/register':
                # Accept any registration
                response = {
                    "success": True,
                    "message": "Registration successful! Welcome to DocShare.",
                    "data": {
                        "user": {
                            "id": int(time.time() * 1000),
                            "username": data.get('username', 'new_user'),
                            "email": data.get('email', 'user@example.com'),
                            "first_name": data.get('firstName', ''),
                            "last_name": data.get('lastName', ''),
                            "role": "USER",
                            "created_at": time.strftime('%Y-%m-%d %H:%M:%S'),
                            "wallet_balance": 200.0
                        }
                    },
                    "timestamp": time.strftime('%Y-%m-%d %H:%M:%S')
                }
                
            elif path == '/api/auth/login':
                # Accept any login, but check for demo credentials
                email = data.get('email', '')
                password = data.get('password', '')
                
                if email == 'demo@docshare.com' and password == 'demo123':
                    response = {
                        "user": {
                            "id": 1,
                            "username": "demo_user",
                            "email": "demo@docshare.com",
                            "first_name": "Demo",
                            "last_name": "User",
                            "role": "USER",
                            "wallet_balance": 1250.0,
                            "total_documents": 12,
                            "created_at": "2024-01-01 10:00:00"
                        },
                        "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.python-mock-token.dummy-signature",
                        "token_type": "Bearer",
                        "expires_in": 86400,
                        "refresh_token": "python-refresh-token-dummy",
                        "message": "Login successful! Welcome back.",
                        "timestamp": time.strftime('%Y-%m-%d %H:%M:%S')
                    }
                else:
                    # Accept any credentials for testing
                    response = {
                        "user": {
                            "id": int(time.time() * 1000),
                            "username": email.split('@')[0] if '@' in email else "user",
                            "email": email,
                            "role": "USER",
                            "wallet_balance": 200.0,
                            "created_at": time.strftime('%Y-%m-%d %H:%M:%S')
                        },
                        "access_token": f"python-token-{int(time.time())}",
                        "token_type": "Bearer",
                        "expires_in": 86400,
                        "refresh_token": f"python-refresh-{int(time.time())}",
                        "message": "Login successful!",
                        "timestamp": time.strftime('%Y-%m-%d %H:%M:%S')
                    }
                    
            elif path == '/api/auth/logout':
                # Simple logout endpoint
                response = {
                    "success": True,
                    "message": "Logout successful",
                    "timestamp": time.strftime('%Y-%m-%d %H:%M:%S')
                }
                
            elif path == '/api/test/echo':
                response = {
                    "success": True,
                    "message": "Data received",
                    "received_data": data,
                    "timestamp": time.time()
                }
                
            elif path == '/api/documents/upload':
                # Mock document upload
                response = {
                    "success": True,
                    "message": "Document uploaded successfully",
                    "document": {
                        "id": int(time.time() * 1000),
                        "title": data.get('title', 'Untitled Document'),
                        "description": data.get('description', ''),
                        "price": float(data.get('price', 0)),
                        "status": "PUBLISHED",
                        "createdAt": time.strftime('%Y-%m-%dT%H:%M:%S')
                    }
                }
                
            else:
                response = {
                    "error": "Endpoint not found",
                    "path": self.path,
                    "message": "This endpoint is not implemented in the Python backend"
                }
                
            self._send_response(200, response)
            
        except json.JSONDecodeError:
            # Handle empty or invalid JSON
            self._send_response(200, {
                "success": True,
                "message": "Request processed (empty body)",
                "timestamp": time.strftime('%Y-%m-%d %H:%M:%S')
            })
        except Exception as e:
            print(f"❌ Error: {e}")
            self._send_response(500, {
                "error": str(e),
                "message": "Internal server error"
            })

def run_server():
    port = 8080
    server_address = ('', port)
    httpd = HTTPServer(server_address, DocShareHandler)
    
    print("=" * 60)
    print("🚀 DocShare Python Backend - ENHANCED")
    print("=" * 60)
    print(f"📡 Server running on: http://localhost:{port}")
    print("📋 Available endpoints:")
    print("   GET  /api/health              - Health check")
    print("   GET  /api/public/info         - API info")
    print("   GET  /api/auth/me             - Get current user")
    print("   GET  /api/wallet/my-wallet    - Get wallet data")
    print("   GET  /api/documents           - Get documents (with pagination)")
    print("   GET  /api/library/my-documents - Get library")
    print("   POST /api/auth/register       - User registration")
    print("   POST /api/auth/login          - User login")
    print("   POST /api/auth/logout         - User logout")
    print("   POST /api/documents/upload    - Upload document")
    print("=" * 60)
    print("💡 Demo credentials:")
    print("   Email: demo@docshare.com")
    print("   Password: demo123")
    print("=" * 60)
    print("🛑 Press Ctrl+C to stop the server")
    print("=" * 60)
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n👋 Server stopped.")
        httpd.server_close()

if __name__ == '__main__':
    run_server()