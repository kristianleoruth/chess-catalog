function AboutPanel() {
    const api = window.electronAPI;

    return (
        <footer className="about">
            <p>
                {api
                    ? `Chrome ${api.versions.chrome} · Node ${api.versions.node} · Electron ${api.versions.electron}`
                    : "Running in a regular browser (no Electron)."}
            </p>
        </footer>
    );
}

export default AboutPanel