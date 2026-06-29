document.addEventListener('DOMContentLoaded', () => {
    const pins = [
        document.getElementById('pin0'), // Bit 0 (LSB)
        document.getElementById('pin1'), // Bit 1
        document.getElementById('pin2')  // Bit 2 (MSB)
    ];
    
    const busBinary = document.getElementById('busBinary');
    const busDecimal = document.getElementById('busDecimal');
    const rows = document.querySelectorAll('.matrix-row');

    // 1. Hook Click Events to Toggle Pin Voltage States
    pins.forEach(pin => {
        pin.addEventListener('click', () => {
            const currentState = pin.getAttribute('data-state');
            const newState = currentState === '0' ? '1' : '0';
            
            pin.setAttribute('data-state', newState);
            pin.textContent = newState;
            
            decodeBus();
        });
    });

    // 2. Main Hardware Decoding Logic
    function decodeBus() {
        // Read active wire values directly from the UI attributes
        const b2 = pins[2].getAttribute('data-state'); // MSB
        const b1 = pins[1].getAttribute('data-state');
        const b0 = pins[0].getAttribute('data-state'); // LSB

        const binaryString = `${b2}${b1}${b0}`;
        const targetDecimalAddress = parseInt(binaryString, 2);

        // Update Text Readouts
        busBinary.textContent = binaryString;
        busDecimal.textContent = targetDecimalAddress;

        // 3. Address Line Activation (Demultiplexing)
        rows.forEach(row => {
            const rowAddress = parseInt(row.getAttribute('data-addr'));
            
            // If the row index matches the decoded decimal address, energize the line
            if (rowAddress === targetDecimalAddress) {
                row.classList.add('activated');
            } else {
                row.classList.remove('activated');
            }
        });
    }

    // Initial hardware assessment
    decodeBus();
});
