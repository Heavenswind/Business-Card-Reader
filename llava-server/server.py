from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import torch
from transformers import AutoProcessor, LlavaForConditionalGeneration
import io
import base64
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for React app

# Global variables for model
model = None
processor = None
device = None

def load_model():
    """Load LLaVA model on startup"""
    global model, processor, device

    print("Loading LLaVA model... This may take a few minutes on first run.")

    # Use GPU if available
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Using device: {device}")

    # Load LLaVA 1.5 7B model (smaller, faster)
    model_id = "llava-hf/llava-1.5-7b-hf"

    processor = AutoProcessor.from_pretrained(model_id)

    if device == "cuda":
        # Use 8-bit quantization with CPU offloading for low VRAM GPUs
        model = LlavaForConditionalGeneration.from_pretrained(
            model_id,
            torch_dtype=torch.float16,
            load_in_8bit=True,
            device_map="auto",
            llm_int8_enable_fp32_cpu_offload=True
        )
    else:
        # CPU version
        model = LlavaForConditionalGeneration.from_pretrained(
            model_id,
            torch_dtype=torch.float32
        )
        model = model.to(device)

    print("Model loaded successfully!")

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'device': str(device) if device else 'not initialized'
    })

@app.route('/analyze-business-card', methods=['POST'])
def analyze_business_card():
    """Analyze business card image and extract information"""
    try:
        if model is None:
            return jsonify({'error': 'Model not loaded'}), 500

        # Get image from request
        data = request.json
        if 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400

        # Decode base64 image
        image_data = data['image']
        if image_data.startswith('data:image'):
            image_data = image_data.split(',')[1]

        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')

        # Prepare prompt for business card extraction
        prompt = """USER: <image>
This is a business card. Please extract ALL information from it in JSON format with the following fields:
- name: Full name of the person
- title: Job title/position
- company: Company name
- email: Email address
- phone: Phone number
- address: Physical address (street, city, state, zip)
- website: Website URL

Return ONLY valid JSON, nothing else. If a field is not present, use an empty string.

Example format:
{
  "name": "John Doe",
  "title": "Chief Executive Officer",
  "company": "Acme Corporation",
  "email": "john.doe@acme.com",
  "phone": "+1 (555) 123-4567",
  "address": "123 Main St, Suite 100, New York, NY 10001",
  "website": "www.acme.com"
}

ASSISTANT:"""

        # Process image and text
        inputs = processor(text=prompt, images=image, return_tensors="pt")
        inputs = {k: v.to(device) for k, v in inputs.items()}

        # Generate response
        print("Generating response...")
        with torch.no_grad():
            generate_ids = model.generate(
                **inputs,
                max_new_tokens=500,
                do_sample=False
            )

        # Decode response
        response = processor.batch_decode(
            generate_ids,
            skip_special_tokens=True,
            clean_up_tokenization_spaces=False
        )[0]

        # Extract JSON from response
        # Response format is usually "USER: ... ASSISTANT: {json}"
        if "ASSISTANT:" in response:
            json_text = response.split("ASSISTANT:")[-1].strip()
        else:
            json_text = response

        # Try to parse JSON
        try:
            # Find JSON object in response
            start_idx = json_text.find('{')
            end_idx = json_text.rfind('}') + 1

            if start_idx != -1 and end_idx > start_idx:
                json_text = json_text[start_idx:end_idx]
                card_data = json.loads(json_text)
            else:
                # Fallback: return raw response
                card_data = {
                    'error': 'Could not parse JSON',
                    'raw_response': json_text
                }
        except json.JSONDecodeError as e:
            print(f"JSON decode error: {e}")
            card_data = {
                'error': 'Invalid JSON response',
                'raw_response': json_text
            }

        print("Response:", card_data)

        return jsonify({
            'success': True,
            'data': card_data,
            'raw_response': response
        })

    except Exception as e:
        print(f"Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@app.route('/analyze-simple', methods=['POST'])
def analyze_simple():
    """Simple endpoint for testing"""
    try:
        data = request.json
        image_data = data['image']

        if image_data.startswith('data:image'):
            image_data = image_data.split(',')[1]

        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')

        prompt = "USER: <image>\nDescribe this image briefly.\nASSISTANT:"

        inputs = processor(text=prompt, images=image, return_tensors="pt")
        inputs = {k: v.to(device) for k, v in inputs.items()}

        with torch.no_grad():
            generate_ids = model.generate(**inputs, max_new_tokens=200)

        response = processor.batch_decode(generate_ids, skip_special_tokens=True)[0]

        return jsonify({'response': response})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("="*60)
    print("LLaVA Business Card Scanner Server")
    print("="*60)

    # Load model on startup
    load_model()

    # Get local IP for network access
    import socket
    hostname = socket.gethostname()
    local_ip = socket.gethostbyname(hostname)

    print(f"\nServer starting...")
    print(f"Local access: http://localhost:5000")
    print(f"Network access: http://{local_ip}:5000")
    print(f"\nReady to accept requests!")
    print("="*60)

    # Run server
    app.run(host='0.0.0.0', port=5000, debug=False)
