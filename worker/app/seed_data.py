"""Seeded demo data, embedded as a module.

Generated from app/seed_data.json (the frontend's mock data) because the
Python Workers bundler packages only .py project files — data files would
silently be missing at runtime. Regenerate with worker/make_seed_module.py
after changing the JSON."""

import json

_RAW = r"""
{
  "invoices": [
    {
      "id": "INV-1012",
      "invoiceNumber": "INV-1012",
      "vendor": "Summit IT Solutions",
      "vendorTaxId": "201801200012",
      "poNumber": "PO-4803",
      "invoiceDate": "2026-08-25T09:30:00+08:00",
      "dueDate": "2026-09-24T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 2900,
      "taxAmount": 0,
      "totalAmount": 2900,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-26T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 97.5,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-25T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-12-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-020",
          "poQuantity": 5,
          "invoiceQuantity": 5,
          "poUnitPrice": 220,
          "invoiceUnitPrice": 220,
          "poAmount": 1100,
          "invoiceAmount": 1100,
          "matchStatus": "matched"
        },
        {
          "id": "li-12-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-021",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 450,
          "invoiceUnitPrice": 450,
          "poAmount": 1800,
          "invoiceAmount": 1800,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1012.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-26T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1005",
      "invoiceNumber": "INV-1005",
      "vendor": "Southern Retail Group",
      "vendorTaxId": "201801200005",
      "poNumber": "PO-4806",
      "invoiceDate": "2026-08-24T09:30:00+08:00",
      "dueDate": "2026-09-23T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 5570,
      "taxAmount": 0,
      "totalAmount": 5570,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-25T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.7,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-24T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-5-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-050",
          "poQuantity": 6,
          "invoiceQuantity": 6,
          "poUnitPrice": 140,
          "invoiceUnitPrice": 140,
          "poAmount": 840,
          "invoiceAmount": 840,
          "matchStatus": "matched"
        },
        {
          "id": "li-5-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-051",
          "poQuantity": 5,
          "invoiceQuantity": 5,
          "poUnitPrice": 280,
          "invoiceUnitPrice": 280,
          "poAmount": 1400,
          "invoiceAmount": 1400,
          "matchStatus": "matched"
        },
        {
          "id": "li-5-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-052",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 420,
          "invoiceUnitPrice": 420,
          "poAmount": 1680,
          "invoiceAmount": 1680,
          "matchStatus": "matched"
        },
        {
          "id": "li-5-3",
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-053",
          "poQuantity": 3,
          "invoiceQuantity": 3,
          "poUnitPrice": 550,
          "invoiceUnitPrice": 550,
          "poAmount": 1650,
          "invoiceAmount": 1650,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1005.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-25T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1053",
      "invoiceNumber": "INV-1053",
      "vendor": "Summit Office Solutions",
      "vendorTaxId": "202201889900",
      "poNumber": "PO-5053",
      "invoiceDate": "2026-08-24T00:00:00+08:00",
      "dueDate": "2026-09-23T00:00:00+08:00",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 0,
      "taxAmount": 0,
      "totalAmount": 0,
      "status": "processing_error",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-24T14:12:00+08:00",
      "processingPhase": "failed",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "failed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "pending"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "pending"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "pending"
        }
      ],
      "confidenceScore": null,
      "discrepancies": [],
      "approval": {
        "status": "not_required",
        "assignedTo": "—",
        "assignedRole": "—",
        "priority": "low",
        "comments": []
      },
      "lineItems": [],
      "documents": [
        {
          "name": "invoice_INV1053.pdf",
          "size": "918.5 KB",
          "uploadedAt": "2026-08-24T14:12:00+08:00",
          "type": "pdf"
        }
      ],
      "error": {
        "code": "PROC-500",
        "type": "ProcessingError",
        "message": "An unexpected error occurred while processing this invoice.",
        "timestamp": "2026-08-24T14:13:02+08:00",
        "referenceId": "REF-20260824-1053"
      }
    },
    {
      "id": "INV-1017",
      "invoiceNumber": "INV-1017",
      "vendor": "Cedar Facilities Management",
      "vendorTaxId": "201801200017",
      "poNumber": "PO-4808",
      "invoiceDate": "2026-08-22T09:30:00+08:00",
      "dueDate": "2026-09-21T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 3900,
      "taxAmount": 0,
      "totalAmount": 3900,
      "status": "mismatch",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-23T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 94.1,
      "discrepancies": [
        {
          "type": "quantity",
          "description": "Invoiced quantity exceeds the purchase order quantity.",
          "expectedValue": "8 units",
          "actualValue": "10 units",
          "difference": "2 units",
          "severity": "medium"
        }
      ],
      "approval": {
        "status": "pending",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Quantity mismatch detected",
        "requestedAt": "2026-08-23T09:14:00+08:00",
        "priority": "medium",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-17-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-070",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 60,
          "invoiceUnitPrice": 60,
          "poAmount": 120,
          "invoiceAmount": 120,
          "matchStatus": "matched"
        },
        {
          "id": "li-17-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-071",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 130,
          "invoiceUnitPrice": 130,
          "poAmount": 130,
          "invoiceAmount": 130,
          "matchStatus": "matched"
        },
        {
          "id": "li-17-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-072",
          "poQuantity": 8,
          "invoiceQuantity": 10,
          "poUnitPrice": 190,
          "invoiceUnitPrice": 190,
          "poAmount": 1520,
          "invoiceAmount": 1900,
          "matchStatus": "quantity_mismatch",
          "discrepancy": "Invoiced quantity exceeds purchase order quantity."
        },
        {
          "id": "li-17-3",
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-073",
          "poQuantity": 7,
          "invoiceQuantity": 7,
          "poUnitPrice": 250,
          "invoiceUnitPrice": 250,
          "poAmount": 1750,
          "invoiceAmount": 1750,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1017.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-23T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1010",
      "invoiceNumber": "INV-1010",
      "vendor": "Delta Construction Supplies",
      "vendorTaxId": "201801200010",
      "poNumber": "PO-4811",
      "invoiceDate": "2026-08-21T09:30:00+08:00",
      "dueDate": "2026-09-20T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 2370,
      "taxAmount": 0,
      "totalAmount": 2370,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-22T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.1,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-21T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-10-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-000",
          "poQuantity": 3,
          "invoiceQuantity": 3,
          "poUnitPrice": 240,
          "invoiceUnitPrice": 240,
          "poAmount": 720,
          "invoiceAmount": 720,
          "matchStatus": "matched"
        },
        {
          "id": "li-10-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-001",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 470,
          "invoiceUnitPrice": 470,
          "poAmount": 940,
          "invoiceAmount": 940,
          "matchStatus": "matched"
        },
        {
          "id": "li-10-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-002",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 710,
          "invoiceUnitPrice": 710,
          "poAmount": 710,
          "invoiceAmount": 710,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1010.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-22T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1025",
      "invoiceNumber": "INV-1025",
      "vendor": "—",
      "vendorTaxId": "—",
      "poNumber": null,
      "invoiceDate": "—",
      "dueDate": "—",
      "paymentTerms": "—",
      "currency": "MYR",
      "subtotal": 0,
      "taxAmount": 0,
      "totalAmount": 0,
      "status": "upload_error",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-22T08:05:00+08:00",
      "processingPhase": "failed",
      "processingSteps": [],
      "confidenceScore": null,
      "discrepancies": [],
      "approval": {
        "status": "not_required",
        "assignedTo": "—",
        "assignedRole": "—",
        "priority": "low",
        "comments": []
      },
      "lineItems": [],
      "documents": [],
      "error": {
        "code": "UPLOAD-403",
        "type": "UploadError",
        "message": "The selected file could not be uploaded. Please try again.",
        "timestamp": "2026-08-22T08:05:12+08:00",
        "referenceId": "REF-20260822-1025"
      }
    },
    {
      "id": "INV-1024",
      "invoiceNumber": "INV-1024",
      "vendor": "—",
      "vendorTaxId": "—",
      "poNumber": null,
      "invoiceDate": "—",
      "dueDate": "—",
      "paymentTerms": "—",
      "currency": "MYR",
      "subtotal": 0,
      "taxAmount": 0,
      "totalAmount": 0,
      "status": "processing_error",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-21T10:22:00+08:00",
      "processingPhase": "failed",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "failed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "pending"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "pending"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "pending"
        }
      ],
      "confidenceScore": null,
      "discrepancies": [],
      "approval": {
        "status": "not_required",
        "assignedTo": "—",
        "assignedRole": "—",
        "priority": "low",
        "comments": []
      },
      "lineItems": [],
      "documents": [
        {
          "name": "invoice_INV1024.pdf",
          "size": "1.4 MB",
          "uploadedAt": "2026-08-21T10:22:00+08:00",
          "type": "pdf"
        }
      ],
      "error": {
        "code": "PROC-501",
        "type": "ExtractionError",
        "message": "An unexpected error occurred while processing this invoice.",
        "timestamp": "2026-08-21T10:23:45+08:00",
        "referenceId": "REF-20260821-1024"
      }
    },
    {
      "id": "INV-1003",
      "invoiceNumber": "INV-1003",
      "vendor": "Marine Solutions Berhad",
      "vendorTaxId": "201801200003",
      "poNumber": "PO-4814",
      "invoiceDate": "2026-08-20T09:30:00+08:00",
      "dueDate": "2026-09-19T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 1500,
      "taxAmount": 0,
      "totalAmount": 1500,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-21T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 97.5,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-20T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-3-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-030",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 150,
          "invoiceUnitPrice": 150,
          "poAmount": 600,
          "invoiceAmount": 600,
          "matchStatus": "matched"
        },
        {
          "id": "li-3-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-031",
          "poQuantity": 3,
          "invoiceQuantity": 3,
          "poUnitPrice": 300,
          "invoiceUnitPrice": 300,
          "poAmount": 900,
          "invoiceAmount": 900,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1003.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-21T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1023",
      "invoiceNumber": "INV-1023",
      "vendor": "ABC Supplies",
      "vendorTaxId": "202001012345",
      "poNumber": "PO-5001",
      "invoiceDate": "2026-08-20T00:00:00+08:00",
      "dueDate": "2026-09-19T00:00:00+08:00",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 35000,
      "taxAmount": 0,
      "totalAmount": 35000,
      "status": "mismatch",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-20T11:02:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.6,
      "discrepancies": [
        {
          "type": "price",
          "description": "Unit price on line item exceeds the purchase order price.",
          "expectedValue": "RM 3,000.00",
          "actualValue": "RM 3,500.00",
          "difference": "RM 5,000.00",
          "severity": "high"
        }
      ],
      "approval": {
        "status": "pending",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Price mismatch detected",
        "requestedAt": "2026-08-20T11:03:10+08:00",
        "priority": "high",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-1023-1",
          "description": "Laptop Dell Latitude 5440",
          "itemCode": "DL-5440-I7",
          "poQuantity": 10,
          "invoiceQuantity": 10,
          "poUnitPrice": 3000,
          "invoiceUnitPrice": 3500,
          "poAmount": 30000,
          "invoiceAmount": 35000,
          "matchStatus": "price_mismatch",
          "discrepancy": "Price mismatch — RM 500.00 over PO unit price"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV1023.pdf",
          "size": "402.7 KB",
          "uploadedAt": "2026-08-20T11:02:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1015",
      "invoiceNumber": "INV-1015",
      "vendor": "Hillside Catering Group",
      "vendorTaxId": "201801200015",
      "poNumber": "PO-4816",
      "invoiceDate": "2026-08-18T09:30:00+08:00",
      "dueDate": "2026-09-17T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 1690,
      "taxAmount": 0,
      "totalAmount": 1690,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-19T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 97.5,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-18T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-15-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-050",
          "poQuantity": 8,
          "invoiceQuantity": 8,
          "poUnitPrice": 80,
          "invoiceUnitPrice": 80,
          "poAmount": 640,
          "invoiceAmount": 640,
          "matchStatus": "matched"
        },
        {
          "id": "li-15-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-051",
          "poQuantity": 7,
          "invoiceQuantity": 7,
          "poUnitPrice": 150,
          "invoiceUnitPrice": 150,
          "poAmount": 1050,
          "invoiceAmount": 1050,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1015.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-19T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1022",
      "invoiceNumber": "INV-1022",
      "vendor": "XYZ Technologies",
      "vendorTaxId": "201901234560",
      "poNumber": "PO-5002",
      "invoiceDate": "2026-08-19T00:00:00+08:00",
      "dueDate": "2026-09-18T00:00:00+08:00",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 12400,
      "taxAmount": 0,
      "totalAmount": 12400,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-19T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 99.3,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "—",
        "assignedRole": "—",
        "reason": "No approval required — invoice matched the purchase order",
        "decidedAt": "2026-08-19T09:16:42+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-1022-1",
          "description": "Cisco Catalyst 9200L Switch",
          "itemCode": "HWR-C9200L-24P",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 4800,
          "invoiceUnitPrice": 4800,
          "poAmount": 9600,
          "invoiceAmount": 9600,
          "matchStatus": "matched"
        },
        {
          "id": "li-1022-2",
          "description": "10G SFP+ Transceiver Modules",
          "itemCode": "NET-SFP10G",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 700,
          "invoiceUnitPrice": 700,
          "poAmount": 2800,
          "invoiceAmount": 2800,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV1022.pdf",
          "size": "388.1 KB",
          "uploadedAt": "2026-08-19T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1047",
      "invoiceNumber": "INV-1047",
      "vendor": "Global Tech Solutions Sdn. Bhd.",
      "vendorTaxId": "201701223344",
      "poNumber": null,
      "invoiceDate": "2026-08-18T00:00:00+08:00",
      "dueDate": "2026-09-17T00:00:00+08:00",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 8600,
      "taxAmount": 688,
      "totalAmount": 9288,
      "status": "missing_po",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-18T15:40:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "active"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "pending"
        }
      ],
      "confidenceScore": 42,
      "discrepancies": [
        {
          "type": "missing_po",
          "description": "No matching purchase order was found for this invoice.",
          "expectedValue": "PO required",
          "actualValue": "Not found",
          "difference": "RM 9,288.00",
          "severity": "critical"
        }
      ],
      "approval": {
        "status": "pending",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "No Purchase Order found",
        "requestedAt": "2026-08-18T15:42:00+08:00",
        "priority": "high",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-1047-1",
          "description": "Cloud Migration Consulting",
          "itemCode": "CNS-CLOUD",
          "poQuantity": 0,
          "invoiceQuantity": 1,
          "poUnitPrice": 0,
          "invoiceUnitPrice": 6000,
          "poAmount": 0,
          "invoiceAmount": 6000,
          "matchStatus": "not_in_po",
          "discrepancy": "No PO record — cannot verify"
        },
        {
          "id": "li-1047-2",
          "description": "Data Centre Setup",
          "itemCode": "CNS-DC01",
          "poQuantity": 0,
          "invoiceQuantity": 1,
          "poUnitPrice": 0,
          "invoiceUnitPrice": 2600,
          "poAmount": 0,
          "invoiceAmount": 2600,
          "matchStatus": "not_in_po",
          "discrepancy": "No PO record — cannot verify"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV1047.pdf",
          "size": "2.1 MB",
          "uploadedAt": "2026-08-18T15:40:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1008",
      "invoiceNumber": "INV-1008",
      "vendor": "Harbour Freight Co.",
      "vendorTaxId": "201801200008",
      "poNumber": "PO-4819",
      "invoiceDate": "2026-08-17T09:30:00+08:00",
      "dueDate": "2026-09-16T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 15500,
      "taxAmount": 0,
      "totalAmount": 15500,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-18T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.7,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-17T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-8-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-080",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 250,
          "invoiceUnitPrice": 250,
          "poAmount": 250,
          "invoiceAmount": 250,
          "matchStatus": "matched"
        },
        {
          "id": "li-8-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-081",
          "poQuantity": 8,
          "invoiceQuantity": 8,
          "poUnitPrice": 500,
          "invoiceUnitPrice": 500,
          "poAmount": 4000,
          "invoiceAmount": 4000,
          "matchStatus": "matched"
        },
        {
          "id": "li-8-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-082",
          "poQuantity": 7,
          "invoiceQuantity": 7,
          "poUnitPrice": 750,
          "invoiceUnitPrice": 750,
          "poAmount": 5250,
          "invoiceAmount": 5250,
          "matchStatus": "matched"
        },
        {
          "id": "li-8-3",
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-083",
          "poQuantity": 6,
          "invoiceQuantity": 6,
          "poUnitPrice": 1000,
          "invoiceUnitPrice": 1000,
          "poAmount": 6000,
          "invoiceAmount": 6000,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1008.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-18T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1001",
      "invoiceNumber": "INV-1001",
      "vendor": "Apex Manufacturing Sdn. Bhd.",
      "vendorTaxId": "201801200001",
      "poNumber": "PO-4822",
      "invoiceDate": "2026-08-16T09:30:00+08:00",
      "dueDate": "2026-09-15T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 4570,
      "taxAmount": 0,
      "totalAmount": 4570,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-17T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.1,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-16T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-1-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-010",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 160,
          "invoiceUnitPrice": 160,
          "poAmount": 320,
          "invoiceAmount": 320,
          "matchStatus": "matched"
        },
        {
          "id": "li-1-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-011",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 330,
          "invoiceUnitPrice": 330,
          "poAmount": 330,
          "invoiceAmount": 330,
          "matchStatus": "matched"
        },
        {
          "id": "li-1-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-012",
          "poQuantity": 8,
          "invoiceQuantity": 8,
          "poUnitPrice": 490,
          "invoiceUnitPrice": 490,
          "poAmount": 3920,
          "invoiceAmount": 3920,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1001.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-17T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1013",
      "invoiceNumber": "INV-1013",
      "vendor": "Palmco Industries",
      "vendorTaxId": "201801200013",
      "poNumber": "PO-4824",
      "invoiceDate": "2026-08-14T09:30:00+08:00",
      "dueDate": "2026-09-13T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 2480,
      "taxAmount": 0,
      "totalAmount": 2480,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-15T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.1,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-14T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-13-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-030",
          "poQuantity": 6,
          "invoiceQuantity": 6,
          "poUnitPrice": 90,
          "invoiceUnitPrice": 90,
          "poAmount": 540,
          "invoiceAmount": 540,
          "matchStatus": "matched"
        },
        {
          "id": "li-13-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-031",
          "poQuantity": 5,
          "invoiceQuantity": 5,
          "poUnitPrice": 180,
          "invoiceUnitPrice": 180,
          "poAmount": 900,
          "invoiceAmount": 900,
          "matchStatus": "matched"
        },
        {
          "id": "li-13-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-032",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 260,
          "invoiceUnitPrice": 260,
          "poAmount": 1040,
          "invoiceAmount": 1040,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1013.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-15T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1006",
      "invoiceNumber": "INV-1006",
      "vendor": "CloudNine Services",
      "vendorTaxId": "201801200006",
      "poNumber": "PO-4802",
      "invoiceDate": "2026-08-13T09:30:00+08:00",
      "dueDate": "2026-09-12T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 4940,
      "taxAmount": 0,
      "totalAmount": 4940,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-14T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 97.5,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-13T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-6-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-060",
          "poQuantity": 7,
          "invoiceQuantity": 7,
          "poUnitPrice": 260,
          "invoiceUnitPrice": 260,
          "poAmount": 1820,
          "invoiceAmount": 1820,
          "matchStatus": "matched"
        },
        {
          "id": "li-6-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-061",
          "poQuantity": 6,
          "invoiceQuantity": 6,
          "poUnitPrice": 520,
          "invoiceUnitPrice": 520,
          "poAmount": 3120,
          "invoiceAmount": 3120,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1006.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-14T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1018",
      "invoiceNumber": "INV-1018",
      "vendor": "Jade Consulting Partners",
      "vendorTaxId": "201801200018",
      "poNumber": "PO-4804",
      "invoiceDate": "2026-08-11T09:30:00+08:00",
      "dueDate": "2026-09-10T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 1310,
      "taxAmount": 0,
      "totalAmount": 1310,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-12T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 97.5,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-11T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-18-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-080",
          "poQuantity": 3,
          "invoiceQuantity": 3,
          "poUnitPrice": 190,
          "invoiceUnitPrice": 190,
          "poAmount": 570,
          "invoiceAmount": 570,
          "matchStatus": "matched"
        },
        {
          "id": "li-18-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-081",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 370,
          "invoiceUnitPrice": 370,
          "poAmount": 740,
          "invoiceAmount": 740,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1018.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-12T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1011",
      "invoiceNumber": "INV-1011",
      "vendor": "Oceanic Distribution",
      "vendorTaxId": "201801200011",
      "poNumber": "PO-4807",
      "invoiceDate": "2026-08-10T09:30:00+08:00",
      "dueDate": "2026-09-09T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 2000,
      "taxAmount": 0,
      "totalAmount": 2000,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-11T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.7,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-10T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-11-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-010",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 100,
          "invoiceUnitPrice": 100,
          "poAmount": 400,
          "invoiceAmount": 400,
          "matchStatus": "matched"
        },
        {
          "id": "li-11-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-011",
          "poQuantity": 3,
          "invoiceQuantity": 3,
          "poUnitPrice": 200,
          "invoiceUnitPrice": 200,
          "poAmount": 600,
          "invoiceAmount": 600,
          "matchStatus": "matched"
        },
        {
          "id": "li-11-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-012",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 300,
          "invoiceUnitPrice": 300,
          "poAmount": 600,
          "invoiceAmount": 600,
          "matchStatus": "matched"
        },
        {
          "id": "li-11-3",
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-013",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 400,
          "invoiceUnitPrice": 400,
          "poAmount": 400,
          "invoiceAmount": 400,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1011.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-11T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1004",
      "invoiceNumber": "INV-1004",
      "vendor": "Precision Tools Asia",
      "vendorTaxId": "201801200004",
      "poNumber": "PO-4810",
      "invoiceDate": "2026-08-09T09:30:00+08:00",
      "dueDate": "2026-09-08T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 6010,
      "taxAmount": 0,
      "totalAmount": 6010,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-10T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.1,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-09T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-4-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-040",
          "poQuantity": 5,
          "invoiceQuantity": 5,
          "poUnitPrice": 270,
          "invoiceUnitPrice": 270,
          "poAmount": 1350,
          "invoiceAmount": 1350,
          "matchStatus": "matched"
        },
        {
          "id": "li-4-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-041",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 550,
          "invoiceUnitPrice": 550,
          "poAmount": 2200,
          "invoiceAmount": 2200,
          "matchStatus": "matched"
        },
        {
          "id": "li-4-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-042",
          "poQuantity": 3,
          "invoiceQuantity": 3,
          "poUnitPrice": 820,
          "invoiceUnitPrice": 820,
          "poAmount": 2460,
          "invoiceAmount": 2460,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1004.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-10T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1016",
      "invoiceNumber": "INV-1016",
      "vendor": "Fusion Electronics",
      "vendorTaxId": "201801200016",
      "poNumber": "PO-4812",
      "invoiceDate": "2026-08-07T09:30:00+08:00",
      "dueDate": "2026-09-06T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 7600,
      "taxAmount": 0,
      "totalAmount": 7600,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-08T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.1,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-07T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-16-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-060",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 200,
          "invoiceUnitPrice": 200,
          "poAmount": 200,
          "invoiceAmount": 200,
          "matchStatus": "matched"
        },
        {
          "id": "li-16-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-061",
          "poQuantity": 8,
          "invoiceQuantity": 8,
          "poUnitPrice": 400,
          "invoiceUnitPrice": 400,
          "poAmount": 3200,
          "invoiceAmount": 3200,
          "matchStatus": "matched"
        },
        {
          "id": "li-16-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-062",
          "poQuantity": 7,
          "invoiceQuantity": 7,
          "poUnitPrice": 600,
          "invoiceUnitPrice": 600,
          "poAmount": 4200,
          "invoiceAmount": 4200,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1016.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-08T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1009",
      "invoiceNumber": "INV-1009",
      "vendor": "Sunrise Office Systems",
      "vendorTaxId": "201801200009",
      "poNumber": "PO-4815",
      "invoiceDate": "2026-08-06T09:30:00+08:00",
      "dueDate": "2026-09-05T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 450,
      "taxAmount": 0,
      "totalAmount": 450,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-07T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 97.5,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-06T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-9-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-090",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 110,
          "invoiceUnitPrice": 110,
          "poAmount": 220,
          "invoiceAmount": 220,
          "matchStatus": "matched"
        },
        {
          "id": "li-9-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-091",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 230,
          "invoiceUnitPrice": 230,
          "poAmount": 230,
          "invoiceAmount": 230,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1009.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-07T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1002",
      "invoiceNumber": "INV-1002",
      "vendor": "Northern Logistics",
      "vendorTaxId": "201801200002",
      "poNumber": "PO-4818",
      "invoiceDate": "2026-08-05T09:30:00+08:00",
      "dueDate": "2026-09-04T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 12070,
      "taxAmount": 0,
      "totalAmount": 12070,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-06T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.7,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-05T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-2-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-020",
          "poQuantity": 3,
          "invoiceQuantity": 3,
          "poUnitPrice": 290,
          "invoiceUnitPrice": 290,
          "poAmount": 870,
          "invoiceAmount": 870,
          "matchStatus": "matched"
        },
        {
          "id": "li-2-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-021",
          "poQuantity": 2,
          "invoiceQuantity": 2,
          "poUnitPrice": 570,
          "invoiceUnitPrice": 570,
          "poAmount": 1140,
          "invoiceAmount": 1140,
          "matchStatus": "matched"
        },
        {
          "id": "li-2-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-022",
          "poQuantity": 1,
          "invoiceQuantity": 1,
          "poUnitPrice": 860,
          "invoiceUnitPrice": 860,
          "poAmount": 860,
          "invoiceAmount": 860,
          "matchStatus": "matched"
        },
        {
          "id": "li-2-3",
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-023",
          "poQuantity": 8,
          "invoiceQuantity": 8,
          "poUnitPrice": 1150,
          "invoiceUnitPrice": 1150,
          "poAmount": 9200,
          "invoiceAmount": 9200,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1002.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-06T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1014",
      "invoiceNumber": "INV-1014",
      "vendor": "BrightTech Components",
      "vendorTaxId": "201801200014",
      "poNumber": "PO-4820",
      "invoiceDate": "2026-08-03T09:30:00+08:00",
      "dueDate": "2026-09-02T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 10590,
      "taxAmount": 0,
      "totalAmount": 10590,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-04T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.7,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-03T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-14-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-040",
          "poQuantity": 7,
          "invoiceQuantity": 7,
          "poUnitPrice": 210,
          "invoiceUnitPrice": 210,
          "poAmount": 1470,
          "invoiceAmount": 1470,
          "matchStatus": "matched"
        },
        {
          "id": "li-14-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-041",
          "poQuantity": 6,
          "invoiceQuantity": 6,
          "poUnitPrice": 420,
          "invoiceUnitPrice": 420,
          "poAmount": 2520,
          "invoiceAmount": 2520,
          "matchStatus": "matched"
        },
        {
          "id": "li-14-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-042",
          "poQuantity": 5,
          "invoiceQuantity": 5,
          "poUnitPrice": 640,
          "invoiceUnitPrice": 640,
          "poAmount": 3200,
          "invoiceAmount": 3200,
          "matchStatus": "matched"
        },
        {
          "id": "li-14-3",
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-043",
          "poQuantity": 4,
          "invoiceQuantity": 4,
          "poUnitPrice": 850,
          "invoiceUnitPrice": 850,
          "poAmount": 3400,
          "invoiceAmount": 3400,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1014.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-04T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    },
    {
      "id": "INV-1007",
      "invoiceNumber": "INV-1007",
      "vendor": "Vertex Engineering",
      "vendorTaxId": "201801200007",
      "poNumber": "PO-4823",
      "invoiceDate": "2026-08-02T09:30:00+08:00",
      "dueDate": "2026-09-01T01:30:00.000Z",
      "paymentTerms": "Net 30",
      "currency": "MYR",
      "subtotal": 5070,
      "taxAmount": 0,
      "totalAmount": 5070,
      "status": "completed",
      "uploadedBy": "Ashraful Islam",
      "uploadedAt": "2026-08-03T09:14:00+08:00",
      "processingPhase": "done",
      "processingSteps": [
        {
          "id": "step-0",
          "label": "Invoice Received",
          "status": "completed"
        },
        {
          "id": "step-1",
          "label": "Extracting Invoice Data",
          "status": "completed"
        },
        {
          "id": "step-2",
          "label": "Finding Purchase Order",
          "status": "completed"
        },
        {
          "id": "step-3",
          "label": "Matching & Verification",
          "status": "completed"
        },
        {
          "id": "step-4",
          "label": "Checking Discrepancies",
          "status": "completed"
        },
        {
          "id": "step-5",
          "label": "Routing for Approval",
          "status": "completed"
        }
      ],
      "confidenceScore": 98.1,
      "discrepancies": [],
      "approval": {
        "status": "approved",
        "assignedTo": "Ashraful Islam",
        "assignedRole": "Finance Manager",
        "reason": "Invoice verified automatically",
        "decidedAt": "2026-08-02T09:30:00+08:00",
        "priority": "low",
        "comments": []
      },
      "lineItems": [
        {
          "id": "li-7-0",
          "description": "Standard Service Package",
          "itemCode": "SVC-070",
          "poQuantity": 8,
          "invoiceQuantity": 8,
          "poUnitPrice": 130,
          "invoiceUnitPrice": 130,
          "poAmount": 1040,
          "invoiceAmount": 1040,
          "matchStatus": "matched"
        },
        {
          "id": "li-7-1",
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-071",
          "poQuantity": 7,
          "invoiceQuantity": 7,
          "poUnitPrice": 250,
          "invoiceUnitPrice": 250,
          "poAmount": 1750,
          "invoiceAmount": 1750,
          "matchStatus": "matched"
        },
        {
          "id": "li-7-2",
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-072",
          "poQuantity": 6,
          "invoiceQuantity": 6,
          "poUnitPrice": 380,
          "invoiceUnitPrice": 380,
          "poAmount": 2280,
          "invoiceAmount": 2280,
          "matchStatus": "matched"
        }
      ],
      "documents": [
        {
          "name": "invoice_INV-1007.pdf",
          "size": "412.3 KB",
          "uploadedAt": "2026-08-03T09:14:00+08:00",
          "type": "pdf"
        }
      ]
    }
  ],
  "purchaseOrders": [
    {
      "poNumber": "PO-4803",
      "vendor": "Summit IT Solutions",
      "status": "open",
      "issuedDate": "2026-08-25T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-020",
          "quantity": 5,
          "unitPrice": 220
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-021",
          "quantity": 4,
          "unitPrice": 450
        }
      ],
      "totalAmount": 2900
    },
    {
      "poNumber": "PO-4806",
      "vendor": "Southern Retail Group",
      "status": "open",
      "issuedDate": "2026-08-24T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-050",
          "quantity": 6,
          "unitPrice": 140
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-051",
          "quantity": 5,
          "unitPrice": 280
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-052",
          "quantity": 4,
          "unitPrice": 420
        },
        {
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-053",
          "quantity": 3,
          "unitPrice": 550
        }
      ],
      "totalAmount": 5570
    },
    {
      "poNumber": "PO-4808",
      "vendor": "Cedar Facilities Management",
      "status": "open",
      "issuedDate": "2026-08-22T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-070",
          "quantity": 2,
          "unitPrice": 60
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-071",
          "quantity": 1,
          "unitPrice": 130
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-072",
          "quantity": 8,
          "unitPrice": 190
        },
        {
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-073",
          "quantity": 7,
          "unitPrice": 250
        }
      ],
      "totalAmount": 3520
    },
    {
      "poNumber": "PO-4811",
      "vendor": "Delta Construction Supplies",
      "status": "open",
      "issuedDate": "2026-08-21T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-000",
          "quantity": 3,
          "unitPrice": 240
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-001",
          "quantity": 2,
          "unitPrice": 470
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-002",
          "quantity": 1,
          "unitPrice": 710
        }
      ],
      "totalAmount": 2370
    },
    {
      "poNumber": "PO-4814",
      "vendor": "Marine Solutions Berhad",
      "status": "open",
      "issuedDate": "2026-08-20T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-030",
          "quantity": 4,
          "unitPrice": 150
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-031",
          "quantity": 3,
          "unitPrice": 300
        }
      ],
      "totalAmount": 1500
    },
    {
      "poNumber": "PO-5001",
      "vendor": "ABC Supplies",
      "status": "open",
      "issuedDate": "2026-08-20T00:00:00+08:00",
      "lineItems": [
        {
          "description": "Laptop Dell Latitude 5440",
          "itemCode": "DL-5440-I7",
          "quantity": 10,
          "unitPrice": 3000
        }
      ],
      "totalAmount": 30000
    },
    {
      "poNumber": "PO-4816",
      "vendor": "Hillside Catering Group",
      "status": "open",
      "issuedDate": "2026-08-18T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-050",
          "quantity": 8,
          "unitPrice": 80
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-051",
          "quantity": 7,
          "unitPrice": 150
        }
      ],
      "totalAmount": 1690
    },
    {
      "poNumber": "PO-5002",
      "vendor": "XYZ Technologies",
      "status": "open",
      "issuedDate": "2026-08-19T00:00:00+08:00",
      "lineItems": [
        {
          "description": "Cisco Catalyst 9200L Switch",
          "itemCode": "HWR-C9200L-24P",
          "quantity": 2,
          "unitPrice": 4800
        },
        {
          "description": "10G SFP+ Transceiver Modules",
          "itemCode": "NET-SFP10G",
          "quantity": 4,
          "unitPrice": 700
        }
      ],
      "totalAmount": 12400
    },
    {
      "poNumber": "PO-4819",
      "vendor": "Harbour Freight Co.",
      "status": "open",
      "issuedDate": "2026-08-17T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-080",
          "quantity": 1,
          "unitPrice": 250
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-081",
          "quantity": 8,
          "unitPrice": 500
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-082",
          "quantity": 7,
          "unitPrice": 750
        },
        {
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-083",
          "quantity": 6,
          "unitPrice": 1000
        }
      ],
      "totalAmount": 15500
    },
    {
      "poNumber": "PO-4822",
      "vendor": "Apex Manufacturing Sdn. Bhd.",
      "status": "open",
      "issuedDate": "2026-08-16T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-010",
          "quantity": 2,
          "unitPrice": 160
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-011",
          "quantity": 1,
          "unitPrice": 330
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-012",
          "quantity": 8,
          "unitPrice": 490
        }
      ],
      "totalAmount": 4570
    },
    {
      "poNumber": "PO-4824",
      "vendor": "Palmco Industries",
      "status": "open",
      "issuedDate": "2026-08-14T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-030",
          "quantity": 6,
          "unitPrice": 90
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-031",
          "quantity": 5,
          "unitPrice": 180
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-032",
          "quantity": 4,
          "unitPrice": 260
        }
      ],
      "totalAmount": 2480
    },
    {
      "poNumber": "PO-4802",
      "vendor": "CloudNine Services",
      "status": "open",
      "issuedDate": "2026-08-13T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-060",
          "quantity": 7,
          "unitPrice": 260
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-061",
          "quantity": 6,
          "unitPrice": 520
        }
      ],
      "totalAmount": 4940
    },
    {
      "poNumber": "PO-4804",
      "vendor": "Jade Consulting Partners",
      "status": "open",
      "issuedDate": "2026-08-11T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-080",
          "quantity": 3,
          "unitPrice": 190
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-081",
          "quantity": 2,
          "unitPrice": 370
        }
      ],
      "totalAmount": 1310
    },
    {
      "poNumber": "PO-4807",
      "vendor": "Oceanic Distribution",
      "status": "open",
      "issuedDate": "2026-08-10T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-010",
          "quantity": 4,
          "unitPrice": 100
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-011",
          "quantity": 3,
          "unitPrice": 200
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-012",
          "quantity": 2,
          "unitPrice": 300
        },
        {
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-013",
          "quantity": 1,
          "unitPrice": 400
        }
      ],
      "totalAmount": 2000
    },
    {
      "poNumber": "PO-4810",
      "vendor": "Precision Tools Asia",
      "status": "open",
      "issuedDate": "2026-08-09T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-040",
          "quantity": 5,
          "unitPrice": 270
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-041",
          "quantity": 4,
          "unitPrice": 550
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-042",
          "quantity": 3,
          "unitPrice": 820
        }
      ],
      "totalAmount": 6010
    },
    {
      "poNumber": "PO-4812",
      "vendor": "Fusion Electronics",
      "status": "open",
      "issuedDate": "2026-08-07T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-060",
          "quantity": 1,
          "unitPrice": 200
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-061",
          "quantity": 8,
          "unitPrice": 400
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-062",
          "quantity": 7,
          "unitPrice": 600
        }
      ],
      "totalAmount": 7600
    },
    {
      "poNumber": "PO-4815",
      "vendor": "Sunrise Office Systems",
      "status": "open",
      "issuedDate": "2026-08-06T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-090",
          "quantity": 2,
          "unitPrice": 110
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-091",
          "quantity": 1,
          "unitPrice": 230
        }
      ],
      "totalAmount": 450
    },
    {
      "poNumber": "PO-4818",
      "vendor": "Northern Logistics",
      "status": "open",
      "issuedDate": "2026-08-05T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-020",
          "quantity": 3,
          "unitPrice": 290
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-021",
          "quantity": 2,
          "unitPrice": 570
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-022",
          "quantity": 1,
          "unitPrice": 860
        },
        {
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-023",
          "quantity": 8,
          "unitPrice": 1150
        }
      ],
      "totalAmount": 12070
    },
    {
      "poNumber": "PO-4820",
      "vendor": "BrightTech Components",
      "status": "open",
      "issuedDate": "2026-08-03T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-040",
          "quantity": 7,
          "unitPrice": 210
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-041",
          "quantity": 6,
          "unitPrice": 420
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-042",
          "quantity": 5,
          "unitPrice": 640
        },
        {
          "description": "Support & Maintenance — Term 4",
          "itemCode": "SVC-043",
          "quantity": 4,
          "unitPrice": 850
        }
      ],
      "totalAmount": 10590
    },
    {
      "poNumber": "PO-4823",
      "vendor": "Vertex Engineering",
      "status": "open",
      "issuedDate": "2026-08-02T09:30:00+08:00",
      "lineItems": [
        {
          "description": "Standard Service Package",
          "itemCode": "SVC-070",
          "quantity": 8,
          "unitPrice": 130
        },
        {
          "description": "Support & Maintenance — Term 2",
          "itemCode": "SVC-071",
          "quantity": 7,
          "unitPrice": 250
        },
        {
          "description": "Support & Maintenance — Term 3",
          "itemCode": "SVC-072",
          "quantity": 6,
          "unitPrice": 380
        }
      ],
      "totalAmount": 5070
    },
    {
      "poNumber": "PO-5003",
      "vendor": "Nusantara Office Co",
      "status": "open",
      "issuedDate": "2026-08-21T00:00:00+08:00",
      "lineItems": [
        {
          "description": "Monitor Dell UltraSharp 27",
          "itemCode": "MN-U2723",
          "quantity": 6,
          "unitPrice": 950
        }
      ],
      "totalAmount": 5700
    },
    {
      "poNumber": "PO-5004",
      "vendor": "Nusantara Office Co",
      "status": "open",
      "issuedDate": "2026-08-22T00:00:00+08:00",
      "lineItems": [
        {
          "description": "Ergonomic Chair Mesh",
          "itemCode": "CH-MESH01",
          "quantity": 4,
          "unitPrice": 1250
        },
        {
          "description": "Standing Desk 140cm",
          "itemCode": "DSK-ST140",
          "quantity": 4,
          "unitPrice": 1800
        }
      ],
      "totalAmount": 12200
    },
    {
      "poNumber": "PO-5005",
      "vendor": "Borneo Print & Paper",
      "status": "open",
      "issuedDate": "2026-08-23T00:00:00+08:00",
      "lineItems": [
        {
          "description": "A4 Premium Paper Carton",
          "itemCode": "PP-A4C",
          "quantity": 40,
          "unitPrice": 88
        },
        {
          "description": "Toner Black High-Yield",
          "itemCode": "TN-BLKH",
          "quantity": 12,
          "unitPrice": 320
        },
        {
          "description": "Stapler Heavy Duty",
          "itemCode": "ST-HD01",
          "quantity": 6,
          "unitPrice": 55
        }
      ],
      "totalAmount": 7690
    },
    {
      "poNumber": "PO-5006",
      "vendor": "Selat Logistics Sdn Bhd",
      "status": "open",
      "issuedDate": "2026-08-24T00:00:00+08:00",
      "lineItems": [
        {
          "description": "Freight Charge KUL-SIN",
          "itemCode": "FRT-KULSIN",
          "quantity": 1,
          "unitPrice": 4200
        }
      ],
      "totalAmount": 4200
    }
  ],
  "auditEvents": [
    {
      "id": "evt-20260829-1145",
      "timestamp": "2026-08-29T11:45:12+08:00",
      "actor": "Ashraful Islam",
      "action": "User login",
      "module": "System",
      "description": "Successful login via email/password (demo session).",
      "status": "success",
      "ipAddress": "192.168.10.21"
    },
    {
      "id": "evt-20260828-1650",
      "timestamp": "2026-08-28T16:50:04+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Invoice verified",
      "module": "Invoice",
      "invoiceId": "INV-1022",
      "description": "Invoice INV-1022 matched purchase order PO-5002 — no discrepancies found.",
      "status": "success",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260828-1622",
      "timestamp": "2026-08-28T16:22:41+08:00",
      "actor": "Ashraful Islam",
      "action": "Downloaded report",
      "module": "Report",
      "invoiceId": "INV-1022",
      "description": "Verification report downloaded for INV-1022.",
      "status": "info",
      "ipAddress": "192.168.10.21"
    },
    {
      "id": "evt-20260828-1619",
      "timestamp": "2026-08-28T16:19:30+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Approval requested",
      "module": "Approval",
      "invoiceId": "INV-1023",
      "description": "INV-1023 routed for approval — price mismatch detected against PO-5001.",
      "status": "warning",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260828-1618",
      "timestamp": "2026-08-28T16:18:55+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Price mismatch detected",
      "module": "Processing",
      "invoiceId": "INV-1023",
      "description": "Line item 'Laptop Dell Latitude 5440' — invoice RM 3,500.00 vs PO RM 3,000.00.",
      "status": "warning",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260828-1610",
      "timestamp": "2026-08-28T16:10:12+08:00",
      "actor": "Ashraful Islam",
      "action": "Invoice uploaded",
      "module": "Invoice",
      "invoiceId": "INV-1023",
      "description": "invoice_INV1023.pdf (402.7 KB) uploaded for processing.",
      "status": "success",
      "ipAddress": "192.168.10.21"
    },
    {
      "id": "evt-20260824-1413",
      "timestamp": "2026-08-24T14:13:02+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Processing failed",
      "module": "Processing",
      "invoiceId": "INV-1053",
      "description": "Processing error PROC-500 while extracting invoice INV-1053.",
      "status": "error",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260822-0805",
      "timestamp": "2026-08-22T08:05:12+08:00",
      "actor": "Ashraful Islam",
      "action": "Upload failed",
      "module": "Invoice",
      "invoiceId": "INV-1025",
      "description": "File upload failed with code UPLOAD-403 (invoice_INV1025.pdf).",
      "status": "error",
      "ipAddress": "192.168.10.21"
    },
    {
      "id": "evt-20260821-1023",
      "timestamp": "2026-08-21T10:23:45+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Processing failed",
      "module": "Processing",
      "invoiceId": "INV-1024",
      "description": "Extraction error PROC-501 — unreadable document content.",
      "status": "error",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260820-1103",
      "timestamp": "2026-08-20T11:03:10+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Approval requested",
      "module": "Approval",
      "invoiceId": "INV-1023",
      "description": "Approval routed to Finance Manager for INV-1023.",
      "status": "warning",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260819-1542",
      "timestamp": "2026-08-19T15:42:00+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Purchase order not found",
      "module": "Processing",
      "invoiceId": "INV-1047",
      "description": "No matching purchase order found for invoice INV-1047 (Global Tech Solutions).",
      "status": "warning",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260819-1540",
      "timestamp": "2026-08-19T15:40:00+08:00",
      "actor": "Ashraful Islam",
      "action": "Invoice uploaded",
      "module": "Invoice",
      "invoiceId": "INV-1047",
      "description": "invoice_INV1047.pdf (2.1 MB) uploaded for processing.",
      "status": "success",
      "ipAddress": "192.168.10.21"
    },
    {
      "id": "evt-20260819-0916",
      "timestamp": "2026-08-19T09:16:42+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Invoice verified",
      "module": "Invoice",
      "invoiceId": "INV-1022",
      "description": "Invoice INV-1022 verified automatically — perfect match, no approval required.",
      "status": "success",
      "ipAddress": "10.0.4.18"
    },
    {
      "id": "evt-20260818-0901",
      "timestamp": "2026-08-18T09:01:22+08:00",
      "actor": "Sarah Lim",
      "action": "User added",
      "module": "User",
      "description": "New user 'Aisha Rahman' invited to Finance Team with role Approver.",
      "status": "info",
      "ipAddress": "192.168.10.34"
    },
    {
      "id": "evt-20260817-1204",
      "timestamp": "2026-08-17T12:04:40+08:00",
      "actor": "Invoice Sheriff AI",
      "action": "Integration synced",
      "module": "Integration",
      "description": "SAP S/4HANA sync completed — 3 POs imported.",
      "status": "success",
      "ipAddress": "10.0.4.18"
    }
  ],
  "notifications": [
    {
      "id": "ntf-01",
      "type": "approval",
      "title": "Invoice requires approval",
      "description": "INV-1023 (ABC Supplies) has a price mismatch and is awaiting your approval.",
      "timestamp": "2026-08-28T16:19:30+08:00",
      "read": false,
      "muted": false,
      "module": "Approval",
      "link": "/invoices/INV-1023/approval"
    },
    {
      "id": "ntf-02",
      "type": "verified",
      "title": "Invoice verified",
      "description": "INV-1022 (XYZ Technologies) matched PO-5002 — no discrepancies found.",
      "timestamp": "2026-08-28T16:50:04+08:00",
      "read": false,
      "muted": false,
      "module": "Invoices",
      "link": "/invoices/INV-1022"
    },
    {
      "id": "ntf-03",
      "type": "uploaded",
      "title": "Invoice uploaded",
      "description": "invoice_INV1023.pdf was uploaded and queued for processing.",
      "timestamp": "2026-08-28T16:10:12+08:00",
      "read": true,
      "muted": false,
      "module": "Invoices",
      "link": "/invoices/INV-1023"
    },
    {
      "id": "ntf-04",
      "type": "user",
      "title": "New user added",
      "description": "Aisha Rahman was invited to Finance Team with role Approver.",
      "timestamp": "2026-08-18T09:01:22+08:00",
      "read": true,
      "muted": false,
      "module": "Users & Teams",
      "link": "/users-teams"
    },
    {
      "id": "ntf-05",
      "type": "audit",
      "title": "Audit report generated",
      "description": "Weekly audit summary for August 2026 is ready to download.",
      "timestamp": "2026-08-16T08:00:00+08:00",
      "read": true,
      "muted": false,
      "module": "Audit Log",
      "link": "/audit-log"
    },
    {
      "id": "ntf-06",
      "type": "rejected",
      "title": "Invoice rejected",
      "description": "INV-1019 (Oceanic Distribution) was rejected by Finance Manager.",
      "timestamp": "2026-08-14T13:22:50+08:00",
      "read": true,
      "muted": false,
      "module": "Approval",
      "link": "/invoices/INV-1019"
    },
    {
      "id": "ntf-07",
      "type": "security",
      "title": "Security alert",
      "description": "A new sign-in was detected from an unrecognized device.",
      "timestamp": "2026-08-12T22:04:15+08:00",
      "read": true,
      "muted": false,
      "module": "Security"
    },
    {
      "id": "ntf-08",
      "type": "integration",
      "title": "Integration event",
      "description": "SAP S/4HANA sync completed — 3 purchase orders imported.",
      "timestamp": "2026-08-17T12:04:40+08:00",
      "read": true,
      "muted": true,
      "module": "Integrations",
      "link": "/integrations"
    }
  ],
  "users": [
    {
      "id": "usr-01",
      "name": "Ashraful Islam",
      "email": "ashraful.islam@invoicesheriff.io",
      "role": "Finance Manager",
      "team": "Finance Team",
      "status": "active",
      "joinedAt": "2025-11-04T09:00:00+08:00",
      "lastActive": "2026-08-29T11:45:12+08:00",
      "reportsTo": "Chief Financial Officer",
      "twoFactorEnabled": true,
      "lastLogin": "2026-08-29T11:45:12+08:00",
      "avatarInitials": "JH"
    },
    {
      "id": "usr-02",
      "name": "Sarah Lim",
      "email": "sarah.lim@invoicesheriff.io",
      "role": "Accounts Executive",
      "team": "Finance Team",
      "status": "active",
      "joinedAt": "2026-01-12T09:00:00+08:00",
      "lastActive": "2026-08-28T17:32:40+08:00",
      "reportsTo": "Ashraful Islam",
      "twoFactorEnabled": true,
      "lastLogin": "2026-08-28T17:32:40+08:00",
      "avatarInitials": "SL"
    },
    {
      "id": "usr-03",
      "name": "Aisha Rahman",
      "email": "aisha.rahman@invoicesheriff.io",
      "role": "Approver",
      "team": "Finance Team",
      "status": "active",
      "joinedAt": "2026-08-18T09:01:22+08:00",
      "lastActive": "2026-08-27T10:12:05+08:00",
      "reportsTo": "Ashraful Islam",
      "twoFactorEnabled": false,
      "lastLogin": "2026-08-27T10:12:05+08:00",
      "avatarInitials": "AR"
    },
    {
      "id": "usr-04",
      "name": "Tan Wei Ming",
      "email": "wei.ming.tan@invoicesheriff.io",
      "role": "Accounts Executive",
      "team": "Finance Team",
      "status": "active",
      "joinedAt": "2026-02-03T09:00:00+08:00",
      "lastActive": "2026-08-27T15:48:11+08:00",
      "reportsTo": "Ashraful Islam",
      "twoFactorEnabled": true,
      "lastLogin": "2026-08-27T15:48:11+08:00",
      "avatarInitials": "TW"
    },
    {
      "id": "usr-05",
      "name": "Priya Nair",
      "email": "priya.nair@invoicesheriff.io",
      "role": "Approver",
      "team": "Procurement",
      "status": "active",
      "joinedAt": "2026-03-21T09:00:00+08:00",
      "lastActive": "2026-08-26T09:24:33+08:00",
      "reportsTo": "Head of Procurement",
      "twoFactorEnabled": false,
      "lastLogin": "2026-08-26T09:24:33+08:00",
      "avatarInitials": "PN"
    },
    {
      "id": "usr-06",
      "name": "Daniel Wong",
      "email": "daniel.wong@invoicesheriff.io",
      "role": "Viewer",
      "team": "Procurement",
      "status": "invited",
      "joinedAt": "2026-08-25T14:10:00+08:00",
      "lastActive": "—",
      "reportsTo": "Priya Nair",
      "twoFactorEnabled": false,
      "lastLogin": "—",
      "avatarInitials": "DW"
    },
    {
      "id": "usr-07",
      "name": "Farah Aziz",
      "email": "farah.aziz@invoicesheriff.io",
      "role": "Viewer",
      "team": "IT Department",
      "status": "inactive",
      "joinedAt": "2025-12-08T09:00:00+08:00",
      "lastActive": "2026-06-14T11:02:19+08:00",
      "reportsTo": "IT Manager",
      "twoFactorEnabled": true,
      "lastLogin": "2026-06-14T11:02:19+08:00",
      "avatarInitials": "FA"
    },
    {
      "id": "usr-08",
      "name": "System User",
      "email": "system@invoicesheriff.io",
      "role": "System User",
      "team": "Platform",
      "status": "active",
      "joinedAt": "2025-10-01T00:00:00+08:00",
      "lastActive": "2026-08-29T11:58:00+08:00",
      "reportsTo": "—",
      "twoFactorEnabled": true,
      "lastLogin": "2026-08-29T00:00:00+08:00",
      "avatarInitials": "SU"
    }
  ],
  "teams": [
    {
      "id": "team-01",
      "name": "Finance Team",
      "description": "Accounts payable, verification and approvals.",
      "members": 4,
      "createdAt": "2025-10-02T09:00:00+08:00"
    },
    {
      "id": "team-02",
      "name": "Procurement",
      "description": "Purchase order management and vendor relations.",
      "members": 2,
      "createdAt": "2025-11-18T09:00:00+08:00"
    },
    {
      "id": "team-03",
      "name": "IT Department",
      "description": "System administration and integrations.",
      "members": 1,
      "createdAt": "2025-12-08T09:00:00+08:00"
    },
    {
      "id": "team-04",
      "name": "Audit & Compliance",
      "description": "Audit trail review and compliance reporting.",
      "members": 0,
      "createdAt": "2026-08-15T09:00:00+08:00"
    }
  ],
  "integrations": [
    {
      "id": "int-01",
      "name": "SAP S/4HANA",
      "category": "ERP",
      "description": "Synchronise purchase orders and vendor master data.",
      "status": "connected",
      "lastSync": "2026-08-17T12:04:40+08:00",
      "isSimulated": true
    },
    {
      "id": "int-02",
      "name": "Microsoft Dynamics 365",
      "category": "ERP",
      "description": "Import POs and approval hierarchies from Finance & Operations.",
      "status": "connected",
      "lastSync": "2026-08-16T09:31:12+08:00",
      "isSimulated": true
    },
    {
      "id": "int-03",
      "name": "Oracle NetSuite",
      "category": "ERP",
      "description": "Two-way sync of invoices and payment status.",
      "status": "disconnected",
      "lastSync": "2026-08-02T15:20:00+08:00",
      "isSimulated": true
    },
    {
      "id": "int-04",
      "name": "Xero",
      "category": "Accounting",
      "description": "Push verified invoices to Xero for payment runs.",
      "status": "connected",
      "lastSync": "2026-08-18T08:12:55+08:00",
      "isSimulated": true
    },
    {
      "id": "int-05",
      "name": "QuickBooks Online",
      "category": "Accounting",
      "description": "Export approved invoices and reconciliation data.",
      "status": "error",
      "lastSync": "2026-08-15T11:47:02+08:00",
      "isSimulated": true
    },
    {
      "id": "int-06",
      "name": "Google Drive",
      "category": "Storage",
      "description": "Watch folders for incoming invoice PDFs.",
      "status": "connected",
      "lastSync": "2026-08-19T07:55:18+08:00",
      "isSimulated": true
    },
    {
      "id": "int-07",
      "name": "Dropbox",
      "category": "Storage",
      "description": "Watch Dropbox folders for invoice attachments.",
      "status": "disconnected",
      "lastSync": null,
      "isSimulated": true
    },
    {
      "id": "int-08",
      "name": "Slack",
      "category": "Communication",
      "description": "Send approval requests and alerts to team channels.",
      "status": "connected",
      "lastSync": "2026-08-20T10:05:44+08:00",
      "isSimulated": true
    },
    {
      "id": "int-09",
      "name": "Microsoft Teams",
      "category": "Communication",
      "description": "Post verification summaries to finance channels.",
      "status": "disconnected",
      "lastSync": null,
      "isSimulated": true
    },
    {
      "id": "int-10",
      "name": "AWS S3",
      "category": "Storage",
      "description": "Archive processed invoice documents to S3 buckets.",
      "status": "connected",
      "lastSync": "2026-08-21T03:30:00+08:00",
      "isSimulated": true
    }
  ],
  "settings": {
    "general": {
      "companyName": "Invoice Sheriff Sdn. Bhd.",
      "companyEmail": "finance@invoicesheriff.io",
      "currency": "MYR",
      "dateFormat": "DD MMM YYYY",
      "timezone": "Asia/Kuala_Lumpur (GMT+8)",
      "language": "English",
      "theme": "light"
    },
    "ai": {
      "model": "GLM 5.3 Flash (Fireworks AI)",
      "confidenceThreshold": 85,
      "autoVerify": true,
      "capabilities": {
        "lineItemExtraction": true,
        "discrepancyDetection": true,
        "poMatching": true,
        "dataValidation": true
      }
    },
    "processing": {
      "defaultDueDate": "Net 30",
      "duplicateDetection": true,
      "poMatchingPreference": "Auto-match by PO number",
      "autoArchive": true
    },
    "approval": {
      "defaultApprovalPath": "Finance Manager → CFO",
      "approvalTimeout": "48 hours",
      "escalationRule": "Escalate to CFO after timeout",
      "allowRequestChanges": true
    }
  },
  "preferences": {
    "defaultCurrency": "MYR",
    "dateFormat": "DD MMM YYYY",
    "pageSize": "A4",
    "numberFormat": "1,234.56",
    "itemsPerPage": 10,
    "autoLogout": "30 minutes",
    "theme": "light"
  }
}
"""

SEED: dict = json.loads(_RAW)
