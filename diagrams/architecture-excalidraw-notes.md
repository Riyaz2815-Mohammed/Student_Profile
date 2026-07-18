# Architecture Diagram — Excalidraw Notes

Use these descriptions to draw boxes and arrows in Excalidraw (excalidraw.com).

---

## Layout (left to right, top to bottom)

```
┌─────────────────────────────────────────────────────────────────────┐
│  VPC (dashed border, light blue background label)                   │
│                                                                     │
│   ┌──────────────┐   SQL calls via port 3306                        │
│   │  EC2 Instance │ ─────────────────────────────► ┌────────────┐  │
│   │  Node/Express │   sp_register_user()            │  RDS MySQL │  │
│   │  (port 3001)  │   sp_get_user_by_email()        │  (MySQL 8) │  │
│   │               │   sp_create_student_profile()   │            │  │
│   │               │   sp_get_student_profile()      └────────────┘  │
│   └──────┬────────┘                                                 │
│          ▲                                                           │
└──────────┼───────────────────────────────────────────────────────--─┘
           │ HTTPS API calls (/api/*)
           │
┌──────────┴──────────────────────────────────────────────────────────┐
│  CloudFront Distribution                                             │
│  (CDN — caches frontend, forwards /api to EC2)                      │
│                   │ origin (static files)                            │
│                   ▼                                                  │
│            ┌──────────────┐                                          │
│            │  S3 Bucket   │                                          │
│            │  React build │                                          │
│            │  (dist/)     │                                          │
│            └──────────────┘                                          │
└──────────────────────────────────────────────────────────────────---┘
           ▲
           │ HTTPS
           │
    ┌──────┴──────┐
    │  Browser /  │
    │    User     │
    └─────────────┘

 ┌──────────┐
 │   IAM    │  (side box)
 │  Roles & │ — EC2 instance role (SSM, CloudWatch)
 │ Policies │ — S3 bucket policy (CloudFront OAC)
 └──────────┘
```

---

## Box Descriptions

| Box | Color | Label |
|---|---|---|
| Browser/User | Light grey | "Browser / User" |
| CloudFront | Orange | "CloudFront Distribution\n(CDN)" |
| S3 Bucket | Green | "S3 Bucket\nReact Static Build (dist/)" |
| EC2 | Blue | "EC2 t2.micro\nNode.js + Express\nPort 3001" |
| RDS | Purple | "RDS MySQL 8.0\ndb.t3.micro\nPort 3306" |
| VPC | Dashed light blue border | "VPC (default)\nEC2 + RDS in same VPC" |
| IAM | Yellow | "IAM\nRoles & Policies" |

---

## Arrow Labels

| From | To | Label |
|---|---|---|
| Browser | CloudFront | "HTTPS request" |
| CloudFront | S3 | "origin (static files)\nOAC auth" |
| CloudFront | EC2 | "HTTPS /api/* calls\n(proxy or direct)" |
| EC2 | RDS | "MySQL port 3306\nCALL sp_register_user()\nCALL sp_get_user_by_email()\nCALL sp_create_student_profile()\nCALL sp_get_student_profile()" |
| IAM | EC2 | "instance role" (dotted) |
| IAM | S3 | "bucket policy" (dotted) |

---

## Excalidraw Tips

1. Go to [https://excalidraw.com](https://excalidraw.com)
2. Draw rectangles for each box, use the fill color as the label table above
3. Use dashed rectangle for VPC
4. Use arrows with elbow connectors
5. Label arrows using the text tool (click arrow, press Enter)
6. Export as PNG or SVG for your assignment PDF
