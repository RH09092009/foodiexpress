// Micro-interactions and basic functionality

// Add hover effects to buttons
document.querySelectorAll('button, .cta-button, .add-to-cart, .view-menu, .place-order, .reorder').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
        btn.style.transform = 'scale(1.05)';
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'scale(1)';
    });
});

// Cart quantity adjustment
document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const qtySpan = e.target.parentElement.querySelector('span');
        let qty = parseInt(qtySpan.textContent);
        if (e.target.textContent === '+') {
            qty++;
        } else if (qty > 1) {
            qty--;
        }
        qtySpan.textContent = qty;
        // Update total (simplified)
        updateCartTotal();
    });
});

// Remove item from cart
document.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.target.closest('.cart-item').remove();
        updateCartTotal();
    });
});

// Payment method toggle
document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        const cardDetails = document.querySelector('.card-details');
        if (e.target.value === 'card') {
            cardDetails.style.display = 'block';
        } else {
            cardDetails.style.display = 'none';
        }
    });
});

// Simple cart total update (placeholder)
function updateCartTotal() {
    // In a real app, this would recalculate based on items
    console.log('Cart total updated');
}

// Add to cart animation (placeholder)
document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
        btn.textContent = 'Added!';
        btn.style.backgroundColor = '#f9a825';
        setTimeout(() => {
            btn.textContent = 'Add to Cart';
            btn.style.backgroundColor = '';
        }, 1000);
    });
});

// Load dishes from JSON and render menu
let dishes = [];
fetch('dishes.json')
    .then(response => response.json())
    .then(data => {
        dishes = data;
        renderMenu(dishes);
    })
    .catch(error => console.error('Error loading dishes:', error));

const menuGrid = document.getElementById('menu-grid');
const categoryButtons = document.querySelectorAll('.category-btn');

function renderMenu(dishesToRender) {
    menuGrid.innerHTML = '';
    dishesToRender.forEach(dish => {
        const dishDiv = document.createElement('div');
        dishDiv.classList.add('menu-item');
        dishDiv.setAttribute('data-category', dish.category);
        dishDiv.innerHTML = `
            <img src="${dish.image}" alt="${dish.name}">
            <h3>${dish.name}</h3>
            <p>${dish.details}</p>
            <span class="price">$${dish.price.toFixed(2)}</span>
            <button class="add-to-cart">Add to Cart</button>
        `;
        menuGrid.appendChild(dishDiv);
    });
    addAddToCartListeners();
}

function addAddToCartListeners() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.textContent = 'Added!';
            btn.style.backgroundColor = '#f9a825';
            setTimeout(() => {
                btn.textContent = 'Add to Cart';
                btn.style.backgroundColor = '';
            }, 1000);
        });
    });
}

// Category filter buttons
categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const category = btn.getAttribute('data-category');
        if (category === 'all') {
            renderMenu(dishes);
        } else {
            renderMenu(dishes.filter(d => d.category === category));
        }
    });
});

// Search functionality
const searchInput = document.querySelector('.search-bar input');
const searchButton = document.querySelector('.search-bar button');

searchButton.addEventListener('click', () => {
    const query = searchInput.value.toLowerCase();
    const filteredDishes = dishes.filter(dish =>
        dish.name.toLowerCase().includes(query) ||
        dish.details.toLowerCase().includes(query) ||
        dish.category.toLowerCase().includes(query)
    );
    renderMenu(filteredDishes);
});

// Supabase integration
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'YOUR_SUPABASE_URL'; // Replace with your Supabase URL
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'; // Replace with your Supabase anon key
const supabase = createClient(supabaseUrl, supabaseKey);

// Example: Load dishes from Supabase instead of JSON
async function loadDishesFromSupabase() {
    const { data, error } = await supabase
        .from('dishes')
        .select('*');
    if (error) {
        console.error('Error loading dishes from Supabase:', error);
        // Fallback to JSON
        fetch('dishes.json')
            .then(response => response.json())
            .then(data => {
                dishes = data;
                renderMenu(dishes);
            });
    } else {
        dishes = data;
        renderMenu(dishes);
    }
}

// Call this instead of fetch for JSON
// loadDishesFromSupabase();

const apiKey = 'AIzaSyBfuHc7vJ5Ah5BRhwgHGHGV4vcIXZfqDuk';

// Google Maps integration with location search
let map;
let service;
let infowindow;

function initMap() {
    const defaultLocation = new google.maps.LatLng(37.7749, -122.4194); // Default to San Francisco
    map = new google.maps.Map(document.getElementById('map'), {
        center: defaultLocation,
        zoom: 13
    });
    infowindow = new google.maps.InfoWindow();
}

function searchNearbyRestaurants(location) {
    const request = {
        location: location,
        radius: '5000',
        type: ['restaurant']
    };
    service = new google.maps.places.PlacesService(map);
    service.nearbySearch(request, callback);
}

function callback(results, status) {
    if (status === google.maps.places.PlacesServiceStatus.OK) {
        clearMarkers();
        for (let i = 0; i < results.length; i++) {
            createMarker(results[i]);
        }
        map.setCenter(results[0].geometry.location);
    } else {
        alert('No restaurants found near this location.');
    }
}

let markers = [];

function createMarker(place) {
    const marker = new google.maps.Marker({
        map: map,
        position: place.geometry.location
    });
    google.maps.event.addListener(marker, 'click', function () {
        infowindow.setContent(place.name);
        infowindow.open(map, this);
    });
    markers.push(marker);
}

function clearMarkers() {
    markers.forEach(marker => marker.setMap(null));
    markers = [];
}

function loadGoogleMaps() {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=initMap`;
    script.async = true;
    document.head.appendChild(script);
}

document.getElementById('location-btn').addEventListener('click', () => {
    const locationInput = document.getElementById('location-input').value;
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: locationInput }, (results, status) => {
        if (status === 'OK') {
            searchNearbyRestaurants(results[0].geometry.location);
        } else {
            alert('Geocode was not successful for the following reason: ' + status);
        }
    });
});

if (document.getElementById('map')) {
    loadGoogleMaps();
}
