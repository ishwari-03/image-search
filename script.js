const accessKey = 'SHRTxWczIAFIbIZ8pGmv0_6ldNRZ1XwA2_EMpx_1fWE';
const searchForm = document.querySelector('form');
const searchInput = document.querySelector('.search-input');
const imageContainer = document.querySelector('.image-container');
const loadmorebtn = document.querySelector('.loadmorebtn');

let page = 1;

/**
 * Function to fetch images from Unsplash API
 * @param {string} query The search term
 * @param {number} pageNo The page number to fetch
 */
const fetchImages = async (query, pageNo) => {
    // Clear the container only when fetching the first page of a new search
    if (pageNo === 1) {
        imageContainer.innerHTML = '';
    }

    const url = `https://api.unsplash.com/search/photos?query=${query}&per_page=28&page=${pageNo}&client_id=${accessKey}`;
    
    try {
        const response = await fetch(url, { cache: "no-cache" });
        const data = await response.json();
        
        console.log("QUERY:", query);
        console.log("TOTAL:", data.total);

        if (data.results.length > 0) {
            data.results.forEach(photo => {
                // creating imgdiv
                const imageElement = document.createElement('div');
                imageElement.classList.add('imageDiv');

                // *** CRITICAL CHANGE: Use photo.id for the download button's data-attribute ***
                imageElement.innerHTML = `
                    <img src="${photo.urls.regular}" alt="${photo.alt_description || 'Image'}" />
                    <button class="download-btn" data-id="${photo.id}">Download</button>
                `;

                // creating overlay and text
                const overlayElement = document.createElement('div');
                overlayElement.classList.add('overlay');
                
                const overlayText = document.createElement('h3');
                overlayText.innerText = photo.alt_description || 'No description';

                overlayElement.appendChild(overlayText);
                imageElement.appendChild(overlayElement);
                imageContainer.appendChild(imageElement);
            });

            // Handle load more button visibility
            if (data.total_pages === pageNo) {
                loadmorebtn.style.display = 'none';
            } else {
                loadmorebtn.style.display = 'block';
            }
        } else {
            // No results found
            imageContainer.innerHTML = '<h2>No Image Found</h2>';
            loadmorebtn.style.display = 'none';
        }

    } catch (error) {
        console.error("Error fetching images:", error);
        imageContainer.innerHTML = '<h2>Something went wrong while fetching images.</h2>';
        loadmorebtn.style.display = 'none';
    }
}

// ⬇️ Download Functionality Fix ⬇️
document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("download-btn")) {
        // Get the photo ID from the data-id attribute
        const photoId = e.target.getAttribute("data-id");

        // Unsplash requires using the download tracking endpoint for compliance and reliability
        const downloadTrackingUrl = `https://api.unsplash.com/photos/${photoId}/download?client_id=${accessKey}`;

        try {
            // 1. Fetch the download tracking URL to get the final download link
            const response = await fetch(downloadTrackingUrl);
            const data = await response.json();
            
            const finalDownloadUrl = data.url;

            // 2. Open the final download URL in a new tab/window to initiate the download
            if (finalDownloadUrl) {
                // Using window.open() is the most reliable way to force a download 
                // when dealing with an external, correctly-served file.
                window.open(finalDownloadUrl, '_blank');
            } else {
                console.error("No final download link found in tracking response.");
                alert("Failed to get the final download link.");
            }

        } catch (error) {
            console.error("Download failed:", error);
            alert("Failed to initiate download. Check the console for errors.");
        }
    }
});


// Adding event listener to search form
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const inputText = searchInput.value.trim();
    if (inputText !== '') {
        page = 1;
        fetchImages(inputText, page);
    } else {
        imageContainer.innerHTML = '<h2>Please enter a search term</h2>';
        loadmorebtn.style.display = 'none';
    }
});

// Adding event listener to load more button
loadmorebtn.addEventListener('click', () => {
    // Increment page before calling fetchImages
    fetchImages(searchInput.value.trim(), ++page);
});