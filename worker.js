self.onmessage = async function(e) {
    const { targetUrl, chunkSize, mode } = e.data;
    
    async function wasteData() {
        try {
            if (mode === 'upload') {
                // Generate cryptographic random data for upload
                const data = new Uint8Array(chunkSize);
                self.crypto.getRandomValues(data);
                
                // POST request burns upload bandwidth. 
                // On GitHub Pages, it will return 405, but the data is still transmitted.
                await fetch(targetUrl, {
                    method: 'POST',
                    body: data,
                    headers: { 'Content-Type': 'application/octet-stream' },
                    cache: 'no-store'
                });
            } else {
                // Download mode: Fetch a random non-existent file or bypass cache
                // Note: To burn download on GH Pages, usually downloading a large static file is best,
                // but since we don't have one, we just make rapid requests or let the user provide a large file URL.
                // The original project used a large dummy file or random bytes.
                await fetch(targetUrl + '?r=' + Math.random(), {
                    cache: 'no-store'
                }).then(res => res.blob());
            }
        } catch (err) {
            // Server might close connection (e.g. 405 Method Not Allowed), ignore and continue
        }
        
        wasteData();
    }
    
    wasteData();
};