An online Meeting Tool Developed with Stack Laravel and React JS 

# online_meeting

This is a coding assessment project for a simple 1-to-1 video call application.

### Project Overview

The application is built using a Laravel backend and a React frontend, leveraging the Janus WebRTC server for real-time signaling. The UI is designed to facilitate a one-to-one video call with distinct windows for the local and remote video streams.

### Key Features

- **Room Selection:** Users can create or join a video call by entering a unique room ID.
- **Presenter/Viewer Roles:** The application supports two distinct user roles: a `Presenter` who publishes a video stream, and a `Viewer` who subscribes to that stream.
- **UI Controls:** Basic controls for muting audio and toggling the camera are included.

### Tech Stack

- **Backend:** Laravel 12+ (PHP)
- **Frontend:** React (JavaScript)
- **WebRTC Signaling:** Janus WebRTC Gateway

### How to Run Locally

Follow these steps to set up and run the project on your local machine.

1.  **Clone the Repository:**
    ```bash
    git clone [your-repository-url]
    cd online_meeting
    ```

2.  **Install PHP and Composer Dependencies:**
    ```bash
    composer install
    ```

3.  **Install Node.js and npm Dependencies:**
    ```bash
    npm install
    ```

4.  **Run the Laravel Development Server:**
    ```bash
    php artisan serve
    ```
    This will start the backend server, typically at `http://localhost:8000`.

5.  **Compile the React Frontend:**
    Open a new terminal window in the project directory and run the following command to compile the React assets.
    ```bash
    npm run dev
    ```

6.  **Access the Application:**
    Open your web browser and navigate to the URL provided by `php artisan serve` (e.g., `http://localhost:8000`). To test the 1-to-1 connection, open a second browser tab or use a different browser, and join the same room.

