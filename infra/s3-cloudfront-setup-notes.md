# S3 + CloudFront Setup Notes

## 1. Build the Frontend

```bash
# On your local machine (not EC2)
cd student-profile-app/frontend

# Set the production API URL
echo "VITE_API_BASE_URL=http://<YOUR-EC2-PUBLIC-IP-OR-DOMAIN>" > .env

npm install
npm run build
# Output: frontend/dist/
```

## 2. Create an S3 Bucket

1. Go to **S3** in the AWS console
2. Click **Create bucket**
3. Bucket name: `student-profile-app-frontend` (must be globally unique — add your name/random suffix)
4. Region: same as your EC2/RDS
5. **Block all public access: keep checked** (CloudFront will access it via OAC)
6. Versioning: optional, leave off for simplicity
7. Click **Create bucket**

## 3. Upload the Build

```bash
# Install AWS CLI if not present
# Then:
aws s3 sync frontend/dist/ s3://student-profile-app-frontend/ --delete
```

Or drag-and-drop the `dist/` folder contents in the S3 console.

## 4. Create a CloudFront Distribution

1. Go to **CloudFront** → **Create distribution**
2. **Origin domain**: select your S3 bucket
3. **Origin access**: choose **Origin access control settings (recommended)**
   - Create a new OAC (CloudFront will give you a bucket policy to paste into S3)
4. **Default root object**: `index.html`
5. **Viewer protocol policy**: Redirect HTTP to HTTPS
6. **Allowed HTTP methods**: GET, HEAD
7. Click **Create distribution**

### Paste the S3 Bucket Policy (from CloudFront)

CloudFront will show you a policy — copy it and go to:
**S3 → your bucket → Permissions → Bucket policy → Edit → Paste → Save**

## 5. Fix React Router (SPA 404s)

For React Router to work on direct URL access (e.g. `/profile/view` on refresh),
configure CloudFront error pages:

- Go to **CloudFront → your distribution → Error pages**
- Add custom error response:
  - HTTP error code: `403` (and `404`)
  - Response page path: `/index.html`
  - HTTP response code: `200`

## 6. Update CORS on the Backend

Add the CloudFront domain to the allowed origins in `backend/src/app.js`:

```js
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://xxxxxxxx.cloudfront.net",  // your CloudFront domain
  ],
  credentials: true,
}));
```

Restart PM2 on EC2 after the change.

## 7. Access the App

Your app is now live at:
```
https://<cloudfront-domain>.cloudfront.net
```

Calls to `/api/*` go from the browser JS directly to your EC2 endpoint
(configured in `VITE_API_BASE_URL` at build time).
