import React, { useEffect, useRef, useState } from 'react';

const JANUS_SERVER_URL = 'https://dev-live-cast-wrtc.transperfect.com:8089/janus';

const VideoCall = () => {
    const [roomId, setRoomId] = useState('');
    const [userRole, setUserRole] = useState('Presenter');
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoDisabled, setIsVideoDisabled] = useState(false);

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const janusRef = useRef(null);
    const pluginHandleRef = useRef(null);
    const opaqueId = "videoroomtest-" + Janus.randomString(12);


const handleJoinRoom = () => {
    if (!roomId) {
        alert('Please enter a Room ID.');
        return;
    }

    Janus.init({
        debug: "all",
        callback: () => {
            janusRef.current = new Janus({
                server: JANUS_SERVER_URL,
                success: () => {
                    janusRef.current.attach({
                        plugin: "janus.plugin.videoroom",
                        opaqueId: opaqueId,
                        success: (pluginHandle) => {
                            pluginHandleRef.current = pluginHandle;
                            console.log("Plugin attached!");

                            const createRoomRequest = {
                                request: "create",
                                room: parseInt(roomId),
                                permanent: false,
                                description: "Freetzo Meeting Room"
                            };

                            pluginHandle.send({
                                "message": createRoomRequest,
                                success: (result) => {
                                    const event = result.videoroom;
                                    if (event === "created" || event === "already-exists") {
                                        console.log("Room created or already exists, joining now.");
                                        
                                        const joinRequest = {
                                            request: "join",
                                            ptype: userRole === 'Presenter' ? "publisher" : "subscriber",
                                            room: parseInt(roomId),
                                            display: userRole,
                                        };
                                        pluginHandle.send({ "message": joinRequest });

                                        if (userRole === 'Presenter') {
                                            console.log("Attempting to get user media...");
                                            navigator.mediaDevices.getUserMedia({ video: true, audio: true })
                                                .then((stream) => {
                                                    console.log("Successfully got media stream!");
                                                    if (localVideoRef.current) {
                                                        localVideoRef.current.srcObject = stream;
                                                    }
                                                    
                                                    console.log("Creating WebRTC offer...");
                                                    pluginHandle.createOffer({
                                                        media: { audio: true, video: true },
                                                        success: (jsep) => {
                                                            console.log("Offer created successfully, sending to Janus.");
                                                            const publish = { request: "configure", audio: true, video: true };
                                                            pluginHandle.send({ "message": publish, "jsep": jsep });
                                                            console.log("Publish message sent.");
                                                            console.log(publish);
                                                        },
                                                        error: (error) => {
                                                            console.error("WebRTC offer creation error:", error);
                                                        }
                                                    });
                                                })
                                                .catch((error) => {
                                                    console.error("getUserMedia failed:", error.name, error.message);
                                                });
                                        }
                                    }
                                }
                            });
                        },
                        onmessage: (msg, jsep) => {
                            const event = msg.videoroom;

                            if (event === "event" && msg.publishers) {
                                msg.publishers.forEach((publisher) => {
                                    console.log(`Found a publisher with ID: ${publisher.id}`);
                                    const feedId = publisher.id;
                                    janusRef.current.attach({
                                        plugin: "janus.plugin.videoroom",
                                        opaqueId: opaqueId,
                                        success: (subscriberHandle) => {
                                            console.log("Subscriber handle created.");
                                            const subscribe = {
                                                request: "join",
                                                ptype: "subscriber",
                                                room: parseInt(roomId),
                                                feed: feedId
                                            };
                                            subscriberHandle.send({ message: subscribe });
                                            console.log("Subscription request sent.");
                                        },
                                        onremotetrack: (track, mid, on) => {
                                            console.log("Received remote track.");
                                            if (on && track.kind === 'video') {
                                                const remoteStream = new MediaStream([track]);
                                                if (remoteVideoRef.current) {
                                                    remoteVideoRef.current.srcObject = remoteStream;
                                                }
                                            }
                                        },
                                        error: (error) => console.error("Subscriber attachment error:", error)
                                    });
                                });
                            }
                            if (jsep) {
                                console.log("Handling JSEP from Janus.");
                                pluginHandleRef.current.handleRemoteJsep({ jsep });
                            }
                        },
                        oncleanup: () => console.log("Plugin cleaned up!")
                    });
                },
                error: (error) => console.error("Janus connection error:", error),
                destroyed: () => console.log("Janus instance destroyed!")
            });
        }
    });
};

    const toggleAudioMute = () => {
        const isMutedNow = !isMuted;
        setIsMuted(isMutedNow);
        if (localVideoRef.current && localVideoRef.current.srcObject) {
            localVideoRef.current.srcObject.getAudioTracks().forEach(track => {
                track.enabled = !isMutedNow;
            });
        }
    };

    const toggleVideo = () => {
        const isVideoDisabledNow = !isVideoDisabled;
        setIsVideoDisabled(isVideoDisabledNow);
        if (localVideoRef.current && localVideoRef.current.srcObject) {
            localVideoRef.current.srcObject.getVideoTracks().forEach(track => {
                track.enabled = !isVideoDisabledNow;
            });
        }
    };

    useEffect(() => {
        return () => {
            if (janusRef.current) {
                janusRef.current.destroy();
            }
        };
    }, []);

    return (
        <div className="container mt-4">
            {/* Room and Role Selection */}
            <div className="card p-4 mb-4 text-center" style={{ 
                width: '500px',
                marginLeft: '390px',
            }}>
                <h3 className="card-title">Join the Meeting</h3>
                <input
                    type="text"
                    placeholder="Enter Room ID"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                    className="form-control mb-2"
                />
                <select value={userRole} onChange={(e) => setUserRole(e.target.value)} className="form-select mb-2">
                    <option value="Presenter">Presenter</option>
                    <option value="Viewer">Viewer</option>
                </select>
                <button onClick={handleJoinRoom} className="btn btn-primary">Join Room</button>
                <div className="mt-3">
                    Current Role: <strong>{userRole}</strong>
                </div>
            </div>

            {/* Video Windows */}
            <div className="d-flex justify-content-center" style={{ gap: '20px' }}>
                {/* Local Stream Window */}
                <div className="card p-2" style={{ width: '50%' }}>
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <span className="fw-bold">Local Stream</span>
                        <div className="d-flex" style={{ gap: '10px' }}>
                            <button onClick={toggleAudioMute} className="btn btn-danger btn-sm">
                                {isMuted ? 'Unmute Audio' : 'Mute Audio'}
                            </button>
                            <button onClick={toggleVideo} className="btn btn-danger btn-sm">
                                {isVideoDisabled ? 'Enable Video' : 'Disable Video'}
                            </button>
                            {/* ... more controls */}
                        </div>
                    </div>
                    <div className="card-body p-0">
                        <video ref={localVideoRef} id="localVideo" autoPlay muted className="w-100"></video>
                    </div>
                </div>
                {/* Remote Stream Window */}
                <div className="card p-2" style={{ width: '50%' }}>
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <span className="fw-bold">Remote Stream</span>
                        <div className="d-flex" style={{ gap: '10px' }}>
                            {/* ... bandwidth info */}
                        </div>
                    </div>
                    <div className="card-body p-0">
                        <video ref={remoteVideoRef} id="remoteVideo" autoPlay className="w-100"></video>
                    </div>
                </div>
            </div>
        </div>
    );
};

// const styles = {
//     mainContainer: {
//         fontFamily: 'Arial, sans-serif',
//         padding: '20px',
//     },
//     setupSection: {
//         marginBottom: '20px',
//         padding: '20px',
//         border: '1px solid #ddd',
//         borderRadius: '8px',
//         backgroundColor: '#f9f9f9',
//         textAlign: 'center',
//     },
//     input: {
//         margin: '5px',
//         padding: '8px',
//         borderRadius: '4px',
//         border: '1px solid #ccc',
//     },
//     joinButton: {
//         padding: '10px 20px',
//         backgroundColor: '#007bff',
//         color: 'white',
//         border: 'none',
//         borderRadius: '4px',
//         cursor: 'pointer',
//     },
//     roleDisplay: {
//         marginTop: '10px',
//         fontSize: '16px',
//     },
//     videoContainer: {
//         display: 'flex',
//         gap: '20px',
//         justifyContent: 'center',
//     },
//     videoBox: {
//         width: '50%',
//         border: '1px solid #ccc',
//         borderRadius: '8px',
//         overflow: 'hidden',
//         boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
//     },
//     header: {
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         backgroundColor: '#f0f0f0',
//         padding: '10px',
//         borderBottom: '1px solid #ccc',
//     },
//     headerText: {
//         fontWeight: 'bold',
//         fontSize: '14px',
//     },
//     controls: {
//         display: 'flex',
//         gap: '10px',
//     },
//     controlButton: {
//         backgroundColor: '#dc3545',
//         color: 'white',
//         border: 'none',
//         padding: '5px 10px',
//         borderRadius: '5px',
//         cursor: 'pointer',
//     },
//     bandwidthSelect: {
//         padding: '5px',
//         borderRadius: '5px',
//     },
//     videoElement: {
//         width: '100%',
//         display: 'block',
//     },
// };

export default VideoCall;