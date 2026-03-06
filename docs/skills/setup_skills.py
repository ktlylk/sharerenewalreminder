import os
import shutil
import sys

# Define base paths
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(os.path.dirname(SCRIPT_DIR))
SKILLS_SOURCE_DIR = os.path.join(PROJECT_ROOT, '.agent', 'skills', 'skills')
SKILLS_DEST_DIR = os.path.join(PROJECT_ROOT, '.agent', 'skills')

# Dictionary mapping new folder name -> source folder name
REQUIRED_SKILLS = {
    # Core Front-end & Design
    '00_ui-ux-pro-max': 'ui-ux-pro-max',
    '01_frontend-dev-guidelines': 'frontend-dev-guidelines',
    '02_modern-javascript-patterns': 'modern-javascript-patterns',
    
    # Core Back-end & Infrastructure
    '03_postgres-best-practices': 'postgres-best-practices',
    '04_vercel-deployment': 'vercel-deployment',
    '05_backend-dev-guidelines': 'backend-dev-guidelines',
    '06_api-design-principles': 'api-design-principles',
    
    # Security
    '07_security-audit': 'security-audit',
    '08_frontend-security-coder': 'frontend-security-coder',
    '09_backend-security-coder': 'backend-security-coder',
    
    # Debugging & Error Handling
    '10_systematic-debugging': 'systematic-debugging',
    '11_error-detective': 'error-detective',
    
    # Testing & QA
    '12_testing-qa': 'testing-qa',
    '13_javascript-testing-patterns': 'javascript-testing-patterns',
    
    # Code Quality & Architecture
    '14_clean-code': 'clean-code',
    '15_code-refactoring-refactor-clean': 'code-refactoring-refactor-clean',
    '16_code-reviewer': 'code-reviewer',
    '17_software-architecture': 'software-architecture',
    
    # Feature Specific
    '18_telegram-bot-builder': 'telegram-bot-builder',
    
    # Architecture & Workflows
    '19_SPDD': 'SPDD',
    '20_mermaid-expert': 'mermaid-expert',
    '21_design-orchestration': 'design-orchestration',
    '22_workflow-patterns': 'workflow-patterns',

    # Open Source & Deployment Alternatives
    '23_readme': 'readme',
    '24_environment-setup-guide': 'environment-setup-guide',
    '25_docker-expert': 'docker-expert',
    '26_docs-architect': 'docs-architect',
    '27_wiki-onboarding': 'wiki-onboarding',
    '28_deployment-procedures': 'deployment-procedures',
    '29_cloudflare-workers-expert': 'cloudflare-workers-expert',
    '30_neon-postgres': 'neon-postgres',
    '31_render-automation': 'render-automation',
    '32_vercel-deployment': 'vercel-deployment',

    # Documentation & CI/CD
    '33_documentation-templates': 'documentation-templates',
    '34_github-actions-templates': 'github-actions-templates',
    '35_tutorial-engineer': 'tutorial-engineer',
    '36_wiki-page-writer': 'wiki-page-writer',
}

def setup_agent_skills():
    print("🚀 Bắt đầu cài đặt Agent Skills (Full Stack & Security) cho dự án...")
    
    if not os.path.exists(SKILLS_SOURCE_DIR):
        print(f"❌ Lỗi: Không tìm thấy thư mục nguồn chứa skills tại:\n   {SKILLS_SOURCE_DIR}")
        print("💡 Đảm bảo rằng bạn đã clone đầy đủ repository bao gồm cả thư mục .agent/skills/skills")
        sys.exit(1)

    success_count = 0
    
    for dest_name, src_name in REQUIRED_SKILLS.items():
        src_path = os.path.join(SKILLS_SOURCE_DIR, src_name)
        dest_path = os.path.join(SKILLS_DEST_DIR, dest_name)
        
        print(f"\nĐang xử lý: {src_name} -> {dest_name}")
        
        if not os.path.exists(src_path):
            print(f"⚠️  Cảnh báo: Skill gốc '{src_name}' không tồn tại. Bỏ qua.")
            continue
            
        if os.path.exists(dest_path):
            print(f"✅ Skill '{dest_name}' đã được cài đặt từ trước.")
            success_count += 1
        else:
            try:
                shutil.copytree(src_path, dest_path)
                print(f"✨ Cài đặt thành công '{dest_name}'.")
                success_count += 1
            except Exception as e:
                print(f"❌ Lỗi khi copy '{src_name}': {e}")

    print(f"\n🎉 Hoàn tất! Đã cài đặt thành công {success_count}/{len(REQUIRED_SKILLS)} skills.")
    print("Các file skill đã sẵn sàng trong thư mục .agent/skills/")

if __name__ == "__main__":
    setup_agent_skills()
