## Api
The following api response has the nextResetTime values for Token limits. This is the official api that shows the next reset time.

### API to observe
https://api.z.ai/api/monitor/usage/quota/limit

### API Response structure
{
    "code": 200,
    "msg": "Operation successful",
    "data": {
        "limits": [
            {
                "type": "TIME_LIMIT",
                "unit": 5,
                "number": 1,
                "usage": 100,
                "currentValue": 13,
                "remaining": 87,
                "percentage": 13,
                "nextResetTime": 1785166359997,
                "usageDetails": [
                    {
                        "modelCode": "search-prime",
                        "usage": 10
                    },
                    {
                        "modelCode": "web-reader",
                        "usage": 3
                    },
                    {
                        "modelCode": "zread",
                        "usage": 0
                    }
                ]
            },
            {
                "type": "TOKENS_LIMIT",
                "unit": 3,
                "number": 5,
                "percentage": 100,
                "nextResetTime": 1784643970777
            }
        ],
        "level": "lite"
    },
    "success": true
}
